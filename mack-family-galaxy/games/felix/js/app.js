// Felix's Cosmic Kart Cup - the screen, controls, cameras, the display over the race and the main loop.
'use strict';
(function(){
  var $ = function(id){ return document.getElementById(id); }, clamp = FK.clamp, wrapA = FK.wrapA;
  var A = FK.App = {race:null, views:[], paused:false, screen:null, fw:800, fh:450, turn:false, opts:FK.load('opts', {autogas:FK.touch, tilt:false})};
  var cv = $('c'), frame = $('frame'), hud = $('hud'), ui = $('ui');
  var renderer = new T.WebGLRenderer({canvas:cv, antialias:!FK.touch, alpha:true, powerPreference:'high-performance'});
  renderer.setClearColor(0x000000, 0); renderer.autoClear = false;
  A.renderer = renderer;

  FK.el = function(tag, cls, html, parent){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; if(parent) parent.appendChild(e); return e; };
  FK.btn = function(label, cls, fn, parent){ var b = FK.el('button', cls, label, parent); b.type = 'button'; b.addEventListener('click', function(ev){ FK.audio(); FK.sfx('click'); fn(ev, b); }); return b; };
  var toastT = 0;
  FK.toast = function(text, secs){ var t = $('toast'); t.textContent = text; t.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(function(){ t.style.opacity = 0; }, (secs || 3)*1000); };

  // ---- size: fill the window; a phone held upright gets the game turned sideways
  function resize(){
    var W = window.innerWidth, H = window.innerHeight; A.turn = H > W*1.05;
    document.documentElement.classList.toggle('turn', A.turn);
    A.fw = A.turn ? H : W; A.fh = A.turn ? W : H;
    frame.style.setProperty('--u', (Math.min(A.fh, A.fw*0.6)/100) + 'px');
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, FK.touch ? 1.5 : 2)*(A.views.length > 1 ? 0.8 : 1));
    renderer.setSize(A.fw, A.fh, false);
    layoutViews();
    if(FK.onResize) FK.onResize();
  }
  window.addEventListener('resize', resize); window.addEventListener('orientationchange', function(){ setTimeout(resize, 200); });
  // frame coordinates of a pointer event
  A.pt = function(e){ return A.turn ? {x:e.clientY, y:window.innerWidth - e.clientX} : {x:e.clientX, y:e.clientY}; };

  // ---- controls
  var keys = {}, pressed = {};
  window.addEventListener('keydown', function(e){
    if(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if(!keys[e.code]) pressed[e.code] = true; keys[e.code] = true; FK.audio();
    if(A.race && !A.paused && !e.ctrlKey && !e.metaKey && /^(Arrow|Space|Shift|Slash|Period|Comma|Enter|Key[WASDQEXZHRCL])/.test(e.code)) e.preventDefault();
    if(e.code === 'Escape' || (e.code === 'KeyP' && A.race)){ if(A.race && (A.race.state === 'run' || A.race.state === 'count')) A.pause(!A.paused); else menuKey('back'); e.preventDefault(); }
    else if(!A.race || A.paused){ var mk = {ArrowLeft:'left', ArrowRight:'right', ArrowUp:'up', ArrowDown:'down', Enter:'ok', NumpadEnter:'ok', Space:'ok'}[e.code]; if(mk && !(mk === 'ok' && e.repeat)){ menuKey(mk); e.preventDefault(); } }
  });
  window.addEventListener('keyup', function(e){ keys[e.code] = false; });
  window.addEventListener('blur', function(){ keys = {}; });
  var touchIn = {steer:0, drift:false, brake:false, gas:false, item:false, look:false, dir:0, tapDir:0, on:false};
  (function(){
    var pad = $('steer'), knob = $('knob'), stick = $('stick'), pid = null, x0 = 0;
    function mv(e){ if(e.pointerId !== pid) return; var p = A.pt(e), range = stick.offsetWidth*0.36; touchIn.steer = clamp((p.x - x0)/range, -1, 1); knob.style.transform = 'translateX(' + (touchIn.steer*range) + 'px)'; e.preventDefault(); }
    function up(e){ if(e.pointerId !== pid) return; pid = null; touchIn.steer = 0; knob.style.transform = ''; }
    pad.addEventListener('pointerdown', function(e){ if(pid != null) return; pid = e.pointerId; var p = A.pt(e), r = stick.getBoundingClientRect(), c = A.turn ? r.top + r.height/2 : r.left + r.width/2; x0 = A.turn ? c : c; x0 = Math.abs(p.x - c) < stick.offsetWidth*0.5 ? c : p.x; try{ pad.setPointerCapture(pid); }catch(err){} mv(e); FK.audio(); });
    pad.addEventListener('pointermove', mv); pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
    function hold(id, key, tap){ var b = $(id); b.addEventListener('pointerdown', function(e){ touchIn[key] = true; b.classList.add('on'); if(tap) touchIn.itemTap = true; try{ b.setPointerCapture(e.pointerId); }catch(err){} e.preventDefault(); FK.audio(); }); var off = function(){ touchIn[key] = false; touchIn[key + 'Off'] = performance.now(); b.classList.remove('on'); }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); }
    hold('tDrift', 'drift'); hold('tBrake', 'brake'); hold('tGas', 'gas'); hold('tLook', 'look');
    (function(){ var sb = $('tSmash'); if(!sb) return; sb.addEventListener('pointerdown', function(e){ touchIn.hornTap = true; sb.classList.add('on'); e.preventDefault(); FK.audio(); }); var so = function(){ sb.classList.remove('on'); }; sb.addEventListener('pointerup', so); sb.addEventListener('pointercancel', so); sb.addEventListener('pointerleave', so); })();
    // the ITEM button: a tap uses the item the usual way; slide the thumb up (ahead) or down (behind) and let go to pick
    (function(){
      var b = $('tItem'), ip = null, y0 = 0;
      function setD(d){ touchIn.dir = d; b.setAttribute('data-d', d > 0 ? 'u' : d < 0 ? 'd' : ''); }
      b.addEventListener('pointerdown', function(e){ if(ip != null) return; ip = e.pointerId; y0 = A.pt(e).y; setD(0); b.classList.add('on'); try{ b.setPointerCapture(ip); }catch(err){} e.preventDefault(); FK.audio(); });
      b.addEventListener('pointermove', function(e){ if(e.pointerId !== ip) return; var dy = A.pt(e).y - y0, th = Math.max(16, b.offsetHeight*0.3); setD(dy < -th ? 1 : dy > th ? -1 : 0); e.preventDefault(); });
      b.addEventListener('pointerup', function(e){ if(e.pointerId !== ip) return; ip = null; touchIn.itemTap = true; touchIn.tapDir = touchIn.dir || (performance.now() - (touchIn.lookOff || -1e9) < 250 ? -1 : 0); /* both thumbs lifted together still counts as looking back */ setD(0); b.classList.remove('on'); });
      b.addEventListener('pointercancel', function(e){ if(e.pointerId !== ip) return; ip = null; setD(0); b.classList.remove('on'); });
    })();
    document.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    document.addEventListener('touchmove', function(e){ if(!(e.target.closest && e.target.closest('.grid,#gbody,#resList,#bslots,#help'))) e.preventDefault(); }, {passive:false});
    document.addEventListener('gesturestart', function(e){ e.preventDefault(); });
  })();
  var tilt = 0;
  window.addEventListener('deviceorientation', function(e){ if(!A.opts.tilt || e.beta == null) return; var ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0, v = (ang === 90 || ang === -270) ? e.beta : (ang === 270 || ang === -90) ? -e.beta : A.turn ? e.beta : e.gamma; tilt = clamp(v/24, -1, 1); });
  A.askTilt = function(cb){ var D = window.DeviceOrientationEvent; if(D && D.requestPermission){ D.requestPermission().then(function(r){ cb(r === 'granted'); }).catch(function(){ cb(false); }); } else cb(!!D); };

  function pads(){ try{ return navigator.getGamepads ? navigator.getGamepads() : []; }catch(e){ return []; } }
  A.padCount = function(){ var n = 0, p = pads(); for(var i = 0; i < p.length; i++) if(p[i] && p[i].connected) n++; return n; };
  function padN(i){ var p = pads(), n = 0; for(var j = 0; j < p.length; j++){ if(p[j] && p[j].connected){ if(n === i) return p[j]; n++; } } return null; }
  function pb(p, i){ return !!(p && p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4)); }
  // which controls each player uses: with one player, everything; otherwise controllers first, keyboard halves for the rest
  A.devices = function(n){
    if(n <= 1) return ['solo'];
    var g = A.padCount(), needKb = Math.max(0, n - g), out = [], i, kb = 0, gp = 0;
    for(i = 0; i < n; i++){ if(i < needKb && kb < 2) out.push(needKb === 1 ? 'kb' : 'kb' + (++kb)); else out.push('gp' + (gp++)); }
    return out;
  };
  A.devName = function(d){ return d === 'solo' ? 'keyboard, controller or touch' : d === 'kb' ? 'keyboard (WASD or arrows)' : d === 'kb1' ? 'keyboard: WASD, Left Shift drift, E item, R look back' : d === 'kb2' ? 'keyboard: arrows, Right Shift drift, Enter item, L look back' : 'controller ' + (parseInt(d.slice(2), 10) + 1) + (padN(parseInt(d.slice(2), 10)) ? '' : ' (not connected yet)'); };
  function readInput(v, dt){
    var inp = v.kart.inp, d = v.dev, L = 0, R = 0, gas = 0, brake = 0, drift = 0, item = 0, horn = 0, analog = null, start = false;
    var look = 0, back = 0, fwd = 0, force = 0;   // look: see behind while held. back / fwd: which way the item goes if one is used now. force: this press says the way itself
    var k1 = d === 'solo' || d === 'kb' || d === 'kb1', k2 = d === 'solo' || d === 'kb' || d === 'kb2';
    if(k1){ L |= keys.KeyA; R |= keys.KeyD; gas |= keys.KeyW; brake |= keys.KeyS; drift |= keys.ShiftLeft || (d !== 'kb1' && keys.Space); item |= pressed.KeyE || pressed.KeyQ; horn |= pressed.KeyH && d !== 'kb2'; if(pressed.KeyQ) force = 1; back |= keys.KeyS; look |= keys.KeyR || (d !== 'kb2' && keys.KeyC); }   // Q: use the item AHEAD (a lobbed puddle); S held: behind
    if(k2){ L |= keys.ArrowLeft; R |= keys.ArrowRight; gas |= keys.ArrowUp; brake |= keys.ArrowDown; drift |= keys.ShiftRight || keys.Slash || (d !== 'kb2' && keys.KeyZ); item |= pressed.Enter || pressed.Period || (d !== 'kb2' && pressed.KeyX); if(pressed.Period) force = 1; back |= keys.ArrowDown; look |= keys.KeyL || keys.Comma; horn |= pressed.KeyM; }   // full stop: use the item AHEAD; down arrow held: behind
    var gi = d === 'solo' ? 0 : d.slice(0, 2) === 'gp' ? parseInt(d.slice(2), 10) : -1, p = gi >= 0 ? (d === 'solo' && window.MackPad ? MackPad.lastPad() : padN(gi)) : null;   // one player: whichever controller (or phone) was used last
    if(p){
      var ax = p.axes[0] || 0; if(Math.abs(ax) > 0.16) analog = clamp((Math.abs(ax) - 0.16)/0.8, 0, 1)*(ax > 0 ? 1 : -1);
      L |= pb(p, 14); R |= pb(p, 15); gas |= pb(p, 0) || pb(p, 7); brake |= pb(p, 1) || pb(p, 6); drift |= pb(p, 5) || pb(p, 3);   // RB (or Y) drifts
      var ay = p.axes[1] || 0; back |= ay > 0.6 || pb(p, 13); fwd |= ay < -0.7 || pb(p, 12);   // left stick or D-pad, down / up, while pressing the item button
      look |= pb(p, 8) || pb(p, 10) || (p.axes[3] || 0) > 0.55;   // Back / Select, a click of the left stick, or the right stick pulled back
      var ia = pb(p, 11); if(ia && !v.pIa){ item = 1; force = 1; } v.pIa = ia;   // a click of the right stick (the phone's "Throw ahead" button): use the item ahead
      var it = pb(p, 2) || pb(p, 4), st = pb(p, 9), hn = pb(p, 12); if(it && !v.pIt) item = 1; v.pIt = it; if(st && !v.pSt) start = true; v.pSt = st; if(hn && !v.pHn) horn = 1; v.pHn = hn;
    }
    if(d === 'solo' && touchIn.on){
      if(Math.abs(touchIn.steer) > 0.02) analog = touchIn.steer;
      if(A.opts.tilt && Math.abs(tilt) > 0.06) analog = tilt;
      drift |= touchIn.drift; brake |= touchIn.brake; gas |= touchIn.gas; look |= touchIn.look; if(touchIn.dir > 0) fwd = 1; else if(touchIn.dir < 0) back = 1;
    }
    if(d === 'solo' && touchIn.itemTap){ item = 1; if(touchIn.tapDir) force = touchIn.tapDir; touchIn.itemTap = false; touchIn.tapDir = 0; }   // the ITEM button, or a tap on the item slot
    if(d === 'solo' && touchIn.hornTap){ horn = 1; touchIn.hornTap = false; }   // the SMASH button (only there for the Smash Truck)
    if(d === 'solo' && A.opts.autogas && !brake) gas = 1;
    var target = analog != null ? analog : (R ? 1 : 0) - (L ? 1 : 0);
    if(analog != null) inp.steer = target; else { var rate = (target === 0 ? 9 : 5.5)*dt; inp.steer += clamp(target - inp.steer, -rate, rate); }
    inp.gas = gas ? 1 : 0; inp.brake = brake ? 1 : 0; inp.drift = drift ? 1 : 0; inp.item = item ? 1 : 0; inp.horn = horn ? 1 : 0;
    inp.dir = force || (back ? -1 : fwd ? 1 : 0); inp.look = look ? 1 : 0;
    if(start) A.pause(!A.paused);
  }

  // ---- menu navigation with a controller or the arrow keys
  var focusEl = null, navPrev = {}, navT = 0;
  function visibleButtons(){ var top = null, list = ui.querySelectorAll('.scr.on'); if(list.length) top = list[list.length - 1]; if(!top) return []; return Array.prototype.filter.call(top.querySelectorAll('button,a.back'), function(b){ return !b.disabled && b.offsetParent !== null; }); }
  function setFocus(b){ if(focusEl) focusEl.classList.remove('gpf'); focusEl = b; if(b){ b.classList.add('gpf'); if(b.scrollIntoView) b.scrollIntoView({block:'nearest'}); } }
  function menuKey(k){
    var bs = visibleButtons(); if(!bs.length) return;
    if(k === 'back'){ var bk = bs.filter(function(b){ return b.hasAttribute('data-back'); })[0]; if(bk) bk.click(); return; }
    if(k === 'ok'){ if(focusEl && bs.indexOf(focusEl) >= 0) focusEl.click(); else setFocus(first(bs)); return; }
    if(!focusEl || bs.indexOf(focusEl) < 0){ setFocus(first(bs)); return; }
    var r0 = focusEl.getBoundingClientRect(), cx = r0.left + r0.width/2, cy = r0.top + r0.height/2, best = null, bd = 1e9;
    var dir = {left:[-1, 0], right:[1, 0], up:[0, -1], down:[0, 1]}[k]; if(A.turn) dir = [-dir[1], dir[0]];
    bs.forEach(function(b){ if(b === focusEl) return; var r = b.getBoundingClientRect(), dx = r.left + r.width/2 - cx, dy = r.top + r.height/2 - cy, along = dx*dir[0] + dy*dir[1], side = Math.abs(dx*dir[1]) + Math.abs(dy*dir[0]); if(along < 4) return; var sc = along + side*2.5; if(sc < bd){ bd = sc; best = b; } });
    if(best) setFocus(best);
  }
  function first(bs){ return bs.filter(function(b){ return b.classList.contains('go'); })[0] || bs.filter(function(b){ return b.classList.contains('sel'); })[0] || bs[0]; }
  A.menuKey = menuKey; A.clearFocus = function(){ setFocus(null); };
  function padMenus(dt, act){
    navT -= dt; var p = pads(), now = {}, i, any = false;
    for(i = 0; i < p.length; i++){ var g = p[i]; if(!g || !g.connected) continue; var ax = g.axes[0] || 0, ay = g.axes[1] || 0;
      if(pb(g, 14) || ax < -0.6) now.left = 1; if(pb(g, 15) || ax > 0.6) now.right = 1; if(pb(g, 12) || ay < -0.6) now.up = 1; if(pb(g, 13) || ay > 0.6) now.down = 1; if(pb(g, 0)) now.ok = 1; if(pb(g, 1)) now.back = 1; if(pb(g, 9)) now.start = 1; for(var bi = 0; bi < g.buttons.length; bi++) if(pb(g, bi)) any = true; if(Math.abs(ax) > 0.5 || Math.abs(ay) > 0.5) any = true; }
    if(any && !A.padMode){ A.padMode = true; document.documentElement.classList.add('pad'); }
    if(!act){ navPrev = now; return; }
    ['left', 'right', 'up', 'down', 'ok', 'back'].forEach(function(k){ if(now[k] && (!navPrev[k] || (navT <= 0 && k.length > 2 && k !== 'back'))){ menuKey(k); navT = navPrev[k] ? 0.14 : 0.4; } });
    if(now.start && !navPrev.start && A.race && A.paused) A.pause(false);
    navPrev = now;
  }

  // ---- screens
  var screens = {};
  A.addScreen = function(id, cls){ var s = FK.el('div', 'scr ' + (cls || ''), null, ui); s.id = id; screens[id] = s; return s; };
  A.show = function(id, keep){
    Object.keys(screens).forEach(function(k){ if(!(keep && screens[k].classList.contains('on') && k !== id)) screens[k].classList.toggle('on', k === id); });
    A.screen = id; setFocus(null);
    if(id && screens[id]) ui.appendChild(screens[id]);
    if(navPrev.ok || A.padCount()) setTimeout(function(){ if(A.screen === id) menuKey('ok'); }, 30);
  };
  A.hide = function(id){ screens[id].classList.remove('on'); };

  // ---- the display over each player's view
  var ORD = ['st', 'nd', 'rd', 'th', 'th', 'th', 'th', 'th'];
  function layoutViews(){
    var n = A.views.length; if(!n) return;
    var wide = A.fw/A.fh > 1.15, cols = n === 1 ? 1 : (n === 2 && !wide) ? 1 : 2, rows = n === 1 ? 1 : (n === 2 && wide) ? 1 : 2;
    A.grid = {cols:cols, rows:rows};
    A.views.forEach(function(v, i){
      var c = i % cols, r = Math.floor(i/cols); v.x = Math.round(A.fw*c/cols); v.y = Math.round(A.fh*r/rows); v.w = Math.round(A.fw/cols); v.h = Math.round(A.fh/rows);
      if(v.el){ v.el.style.cssText = 'left:' + v.x + 'px;top:' + v.y + 'px;width:' + v.w + 'px;height:' + v.h + 'px;--v:' + (Math.min(v.h, v.w*0.62)/100) + 'px'; v.el.className = 'vp' + (c < cols - 1 ? ' line-r' : '') + (r < rows - 1 ? ' line-b' : '') + (n > 1 ? ' small' : '') + (n > 1 && r === 0 && c === cols - 1 ? ' tr' : ''); }
      if(v.cam){ v.cam.aspect = v.w/v.h; v.baseFov = v.cam.aspect < 1 ? 78 : v.cam.aspect < 1.5 ? 68 : 60; v.cam.updateProjectionMatrix(); }
      if(v.map){ var ms = Math.round(Math.min(v.h, v.w*0.62)*0.3); v.map.width = v.map.height = Math.min(220, Math.max(90, ms)); v.mapDirty = true; }
    });
  }
  function buildHud(G){
    Array.prototype.slice.call(hud.querySelectorAll('.vp')).forEach(function(e){ e.remove(); });
    A.views = G.humans.map(function(k, i){
      var e = FK.el('div', 'vp', '<div class="mud"></div><div class="flash"></div><div class="lap"></div><div class="extra"></div><button class="item" type="button" aria-label="Use item"><img alt=""><b></b><i class="gl gX">X</i><u class="dir"></u><span></span></button><canvas class="map"></canvas><div class="wrong">WRONG WAY!</div><div class="lookb">LOOKING BACK</div><div class="big"></div><div class="msg"></div><div class="react"><img alt=""></div><div class="pos"></div>', hud);
      var v = {kart:k, el:e, dev:G.cfg.devs[i], cam:new T.PerspectiveCamera(60, 1.6, 0.4, 1400), camH:k.h, F:new T.Vector3(Math.sin(k.h), 0, Math.cos(k.h)), U:new T.Vector3(0, 1, 0), fov:60, baseFov:60, c:{}, msgT:0, orbit:0};
      ['mud', 'flash', 'lap', 'extra', 'item', 'map', 'wrong', 'lookb', 'big', 'msg', 'pos', 'react'].forEach(function(n){ v[n] = e.querySelector('.' + n); });
      v.reactImg = v.react.querySelector('img'); v.reactT = 0; v.lastRank = 0; v.leadT = 0;
      v.itemImg = v.item.querySelector('img'); v.itemN = v.item.querySelector('b'); v.itemT = v.item.querySelector('span'); v.dirEl = v.item.querySelector('.dir');
      v.item.addEventListener('pointerdown', function(ev){ k.inp.itemTap = true; ev.preventDefault(); });
      return v;
    });
    hud.style.display = 'block'; $('pauseB').style.display = 'block';
    var touchOn = FK.touch && G.humans.length === 1; touchIn.on = touchOn; touchIn.itemTap = false; touchIn.tapDir = 0; touchIn.dir = 0; touchIn.look = false; $('touch').style.display = touchOn ? 'block' : 'none'; hud.classList.toggle('th', touchOn);
    $('tGas').style.display = A.opts.autogas ? 'none' : 'block';
    // Smash Truck: its own touch button, and a line at the start saying which buttons do what
    if($('tSmash')) $('tSmash').style.display = touchOn && G.humans[0].smash ? 'block' : 'none'; touchIn.hornTap = false;
    A.views.forEach(function(v, i){ if(!v.kart.smash) return; var kb = smashKey(v, touchOn); G.msgs.push({h:i, text:'Smash Truck! ' + (touchOn ? 'Tap ITEM for turbo, tap SMASH to pound.' : kb[1] + ': turbo any time. ' + kb[0] + ': SMASH!'), cls:'good'}); });
    resize();
  }
  // which buttons the Smash Truck's ground pound and turbo are on, for this player's controls: [smash, turbo]
  function smashKey(v, touchOn){
    var d = v.dev, phone = document.documentElement.classList.contains('mackpad-active');
    if(d === 'kb2') return ['M', 'Enter']; if(d === 'kb' || d === 'kb1') return ['H', 'E'];
    if(d === 'solo' && !A.padMode && !phone) return touchOn ? ['SMASH', 'ITEM'] : ['H', 'E'];
    return phone ? ['Horn', 'Item'] : ['D-pad up', 'X'];
  }
  var turboPic = null;
  function turboSrc(){   // the picture in the Smash Truck's empty item slot: a green bolt on purple (unlimited turbo)
    if(turboPic) return turboPic;
    var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), g = x.createRadialGradient(64, 56, 8, 64, 64, 62);
    g.addColorStop(0, '#a56bff'); g.addColorStop(1, '#4a17b8'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.lineWidth = 7; x.strokeStyle = '#3ddc4a'; x.stroke();
    x.beginPath(); [[74, 12], [34, 70], [60, 70], [48, 116], [96, 52], [68, 52]].forEach(function(p, i){ if(i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath();
    x.fillStyle = '#b6f03c'; x.fill(); x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = '#1e0c40'; x.stroke();
    return (turboPic = c.toDataURL());
  }
  function set(v, key, val, fn){ if(v.c[key] !== val){ v.c[key] = val; fn(val); } }
  var faceCache = {}, FACEV = {oliver:3};   // FACEV: bump a racer's number when their portrait or reaction files are redrawn, so browsers fetch the new ones
  // sprites/have.js (written by tools/cut_art.py) lists every picture there is. A missing one is drawn here instead.
  FK.faceSrc = function(id){
    if(FK.HAVE && FK.HAVE['sprites/face-' + id]) return 'sprites/face-' + id + '.webp' + (FACEV[id] ? '?v=' + FACEV[id] : '');
    if(faceCache[id]) return faceCache[id];
    var R = FK.racer(id), c = document.createElement('canvas'); c.width = 200; c.height = 240; var x = c.getContext('2d');
    x.fillStyle = R.suit; x.beginPath(); x.moveTo(20, 240); x.quadraticCurveTo(24, 168, 100, 160); x.quadraticCurveTo(176, 168, 180, 240); x.fill();
    x.fillStyle = R.skin || R.paint; x.beginPath(); x.arc(100, 104, 62, 0, 7); x.fill();
    x.fillStyle = R.hair || R.trim; x.beginPath(); x.arc(100, 92, 66, Math.PI, 0); x.fill();
    x.fillStyle = '#2a1a12'; x.beginPath(); x.arc(78, 116, 7, 0, 7); x.arc(122, 116, 7, 0, 7); x.fill();
    x.strokeStyle = '#7a2a22'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.arc(100, 126, 26, 0.2*Math.PI, 0.8*Math.PI); x.stroke();
    return (faceCache[id] = c.toDataURL());
  };
  // reaction faces: kind is 'happy', 'dizzy' or 'lose'. The family have all three; the oddballs (or a missing
  // picture) fall back to the everyday portrait.
  FK.reactSrc = function(id, kind){
    if(kind && FK.HAVE && FK.HAVE['sprites/face-' + id + '-' + kind]) return 'sprites/face-' + id + '-' + kind + '.webp' + (FACEV[id] ? '?v=' + FACEV[id] : '');
    return FK.faceSrc(id);
  };
  // a picture if we have it, or a plain drawn tile with a word on it
  FK.pic = function(name, word, col){
    if(FK.HAVE && FK.HAVE[name]) return name + '.webp';
    var k = name + '|' + word; if(faceCache[k]) return faceCache[k];
    var c = document.createElement('canvas'); c.width = 160; c.height = 160; var x = c.getContext('2d');
    x.fillStyle = col || '#6a2fc0'; x.beginPath(); x.arc(80, 80, 72, 0, 7); x.fill(); x.strokeStyle = '#9dff3b'; x.lineWidth = 8; x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText((word || '?').slice(0, 8), 80, 82);
    return (faceCache[k] = c.toDataURL());
  };
  // pop a racer's face up on a player's view for a moment
  function react(v, kind){
    if(!v || !v.react) return; var id = v.kart.R.id, src = FK.reactSrc(id, kind);
    if(v.reactSrc !== src){ v.reactSrc = src; v.reactImg.src = src; }
    v.react.className = 'react on ' + kind + (src === FK.faceSrc(id) ? ' plain' : ''); v.reactT = kind === 'dizzy' ? 1.6 : 1.3;
  }
  A.react = function(h, kind){ react(A.views[h], kind); };

  var ICONS = FK.ICONS;
  function itemSrc(k, it){ return it === 'special' ? FK.faceSrc(k.R.id) : FK.pic('sprites/item-' + it, FK.ITEMS[it].n.split(' ').pop()); }
  function updateHud(G, v, dt){
    var k = v.kart, tr = G.tr;
    set(v, 'pos', G.state === 'count' && G.mode === 'tt' ? '' : G.mode === 'tt' ? '' : k.rank + '|' + (k.out ? 1 : 0), function(){ v.pos.innerHTML = G.mode === 'tt' ? '' : k.rank + '<small>' + ORD[k.rank - 1] + '</small>'; });
    var lapTxt;
    if(G.battle){ lapTxt = G.battle === 'coins' ? 'Stars: ' + k.coins : 'Balloons: ' + k.balloons; if(G.timeLeft != null) lapTxt += '<small>Time ' + Math.max(0, Math.ceil(G.timeLeft)) + '</small>'; if(G.battle === 'potato') lapTxt += '<small>' + (k.potato ? 'YOU have the potato!' : 'Potato pops in ' + Math.max(0, Math.ceil(G.potT))) + '</small>'; }
    else if(G.mode === 'ko'){ var left = 0; G.karts.forEach(function(q){ if(!q.out) left++; }); lapTxt = 'Knockout<small>' + left + ' racers left</small>'; }
    else { lapTxt = 'Lap ' + Math.min(G.laps, Math.max(1, k.lap + 1)) + '/' + G.laps; if(G.mode === 'tt') lapTxt += '<small>' + FK.fmtTime(k.finished ? k.ftime : G.time).slice(0, -1) + (G.cfg.ghost ? ' &middot; best ' + FK.fmtTime(G.cfg.ghost.t) : '') + '</small>'; }
    set(v, 'lap', lapTxt, function(t){ v.lap.innerHTML = t; });
    // item slot
    var it = k.roll > 0 ? 'roll' + Math.floor(G.wt*12) % 12 : k.item || (k.smash && !k.finished && !k.out ? 'turbo' : '');
    set(v, 'it', it, function(t){ if(!t){ v.itemImg.style.display = 'none'; v.itemT.textContent = ''; } else if(t === 'turbo'){ v.itemImg.style.display = 'block'; v.itemImg.src = turboSrc(); v.itemT.textContent = 'Turbo'; v.itemTT = 2.5; } else { v.itemImg.style.display = 'block'; v.itemImg.src = k.roll > 0 ? itemSrc(k, ICONS[Math.floor(G.wt*12) % ICONS.length]) : itemSrc(k, k.item); if(k.roll <= 0){ v.itemT.textContent = k.item === 'special' ? k.R.sp : FK.ITEMS[k.item].n; v.itemTT = 2.5; } else v.itemT.textContent = ''; } });
    if(v.itemTT > 0){ v.itemTT -= dt; if(v.itemTT <= 0) v.itemT.textContent = ''; }
    // which way the item will go right now: an arrow on the slot, only for the items that can go two ways
    var two = k.item && k.roll <= 0 && !k.finished ? FK.itemDirs(k, k.item) : '', way = !two ? 0 : (k.inp.dir || (k.inp.look ? -1 : 0)) || (two === 'f' ? 1 : -1);
    set(v, 'way', way, function(w){ v.dirEl.className = 'dir' + (w > 0 ? ' up' : w < 0 ? ' dn' : ''); v.dirEl.title = w > 0 ? 'Goes ahead' : w < 0 ? 'Goes behind' : ''; });
    set(v, 'lookb', !!v.lookOn, function(on){ v.lookb.style.display = on ? 'block' : 'none'; });
    set(v, 'itn', k.itemN > 1 ? k.itemN : 0, function(n){ v.itemN.style.display = n ? 'block' : 'none'; v.itemN.textContent = 'x' + n; });
    set(v, 'mud', k.mud > 0 ? k.mudKind : '', function(m){ v.mud.style.display = m ? 'block' : 'none'; v.mud.className = 'mud' + (m === 'glitter' ? ' glit' : ''); });
    if(k.mud > 0) v.mud.style.opacity = Math.min(0.93, k.mud/1.2);
    if(k.smash){   // the ground pound: which button, and whether it is ready
      var sk = touchIn.on ? '' : smashKey(v, false)[0], ready = !(k.smashCd > 0) && !k.finished && !k.out;
      set(v, 'smk', sk, function(t){ v.extra.className = 'extra smashp'; v.extra.style.display = t ? 'block' : 'none'; v.extra.innerHTML = t ? '<b>SMASH</b> ' + t : ''; });
      set(v, 'smr', ready, function(r){ v.extra.classList.toggle('cool', !r); if(touchIn.on && $('tSmash')) $('tSmash').classList.toggle('cool', !r); });
    }
    set(v, 'wrong', k.wrong > 1.2, function(w){ v.wrong.style.display = w ? 'block' : 'none'; });
    // big text: countdown, finish, out
    var big = '';
    if(G.state === 'count'){ var c = Math.ceil(G.count); big = c <= 3 ? '' + c : ''; }
    else if(G.state === 'run' && G.time < 0.9) big = 'GO!';
    else if(k.out) big = (G.battle ? 'OUT!' : 'KNOCKED OUT') + '<small>' + (G.battle ? '' : 'Place ' + k.rank) + '</small>';
    else if(k.finished) big = G.mode === 'tt' ? FK.fmtTime(k.ftime) : k.rank + ORD[k.rank - 1] + '<small>' + (k.rank === 1 ? 'You win!' : k.rank <= 3 ? 'Great race!' : 'Finished!') + '</small>';
    else if(G.state === 'end' || G.state === 'done') big = G.battle ? (k.rank === 1 ? 'WINNER!' : 'Game over') : '';
    set(v, 'big', big, function(t){ v.big.style.display = t ? 'block' : 'none'; v.big.innerHTML = t; v.big.style.fontSize = t.length > 4 ? 'calc(var(--v)*15)' : ''; });
    if(v.msgT > 0){ v.msgT -= dt; if(v.msgT <= 0) v.msg.style.opacity = 0; }
    if(v.reactT > 0){ v.reactT -= dt; if(v.reactT <= 0) v.react.className = 'react'; }
    // taking the lead in a race: a happy face (not more than once every few seconds)
    v.leadT -= dt;
    if(!G.battle && G.mode !== 'tt' && G.state === 'run' && G.time > 4 && !k.finished && !k.out){ if(k.rank === 1 && v.lastRank > 1 && v.leadT <= 0 && k.spin <= 0){ v.leadT = 8; react(v, 'happy'); v.msg.textContent = 'You took the lead!'; v.msg.className = 'msg good'; v.msg.style.opacity = 1; v.msgT = 1.8; } v.lastRank = k.rank; }
    if(k.finished && !v.finFace && !G.battle){ v.finFace = true; react(v, G.mode === 'tt' || k.rank <= 3 ? 'happy' : 'lose'); v.reactT = 3; }
    v.flash.style.opacity = G.flash > 0 && !FK.reduced ? G.flash*2 : 0;
    // map
    v.mapT = (v.mapT || 0) - dt; if(v.mapT <= 0){ v.mapT = 0.09; drawMap(G, v); }
  }
  function drawMap(G, v){
    var c = v.map, x = c.getContext('2d'), W = c.width, tr = G.tr, b = tr.box, pad = 9, sc = Math.min((W - pad*2)/(b.maxx - b.minx), (W - pad*2)/(b.maxz - b.minz)), ox = W/2 - (b.minx + b.maxx)/2*sc, oy = W/2 - (b.minz + b.maxz)/2*sc, i;
    function X(wx){ return W - (wx*sc + ox); } function Y(wz){ return wz*sc + oy; }   // x is flipped so the map reads the same way the road turns
    x.clearRect(0, 0, W, W);
    if(tr.arena){ x.fillStyle = 'rgba(0,0,0,.45)'; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); if(tr.def.shape === 'round') x.arc(W/2, W/2, tr.def.r*sc, 0, 7); else x.rect(X(b.maxx), Y(b.minz), (b.maxx - b.minx)*sc, (b.maxz - b.minz)*sc); x.fill(); x.stroke(); x.fillStyle = '#9aa2ad'; tr.obs.forEach(function(o){ x.beginPath(); x.arc(X(o.x), Y(o.z), o.r*sc, 0, 7); x.fill(); });
      if(G.coins){ x.fillStyle = '#ffd23a'; G.coins.forEach(function(q){ x.fillRect(X(q.x) - 1.5, Y(q.z) - 1.5, 3, 3); }); } }
    else {
      x.lineJoin = 'round'; x.beginPath(); for(i = 0; i < tr.n; i += 2){ var p = tr.S[i].p; if(i) x.lineTo(X(p.x), Y(p.z)); else x.moveTo(X(p.x), Y(p.z)); } x.closePath();
      x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 7; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 3.4; x.stroke();
      var on = false, any = false; x.beginPath(); for(i = 0; i <= tr.n; i++){ var sb = tr.S[i % tr.n]; if(sb.bridge && !sb.loop){ if(on) x.lineTo(X(sb.p.x), Y(sb.p.z)); else { x.moveTo(X(sb.p.x), Y(sb.p.z)); on = true; any = true; } } else on = false; }
      if(any){ x.lineCap = 'butt'; x.strokeStyle = 'rgba(0,0,0,.75)'; x.lineWidth = 7.5; x.stroke(); x.strokeStyle = '#ffe9a0'; x.lineWidth = 3.4; x.stroke(); }
      var s0 = tr.S[0]; x.strokeStyle = '#ffd23a'; x.lineWidth = 3; x.beginPath(); x.moveTo(X(s0.p.x - s0.n.x*9), Y(s0.p.z - s0.n.z*9)); x.lineTo(X(s0.p.x + s0.n.x*9), Y(s0.p.z + s0.n.z*9)); x.stroke();
    }
    for(i = G.order.length - 1; i >= 0; i--){ var k = G.order[i]; if(k.out) continue; var me = k === v.kart, r = me ? 5 : k.human >= 0 ? 4.4 : 3.2; x.beginPath(); x.arc(X(k.x), Y(k.z), r, 0, 7); x.fillStyle = k.human >= 0 ? FK.PCOL[k.human] : k.potato ? '#ff7a1a' : '#cfd6de'; x.fill(); x.lineWidth = me ? 2 : 1; x.strokeStyle = me ? '#fff' : '#20242c'; x.stroke(); }
    if(G.battle === 'potato'){ G.karts.forEach(function(k2){ if(k2.potato){ x.strokeStyle = '#ff7a1a'; x.lineWidth = 2; x.beginPath(); x.arc(X(k2.x), Y(k2.z), 8, 0, 7); x.stroke(); } }); }
  }
  function pushMsgs(G){
    while(G.msgs.length){ var m = G.msgs.shift(); if(m.h < 0){ var a = $('hudAll'); a.textContent = m.text; a.style.opacity = 1; clearTimeout(a._t); a._t = setTimeout(function(){ a.style.opacity = 0; }, 2200); continue; }
      var v = A.views[m.h]; if(!v) continue; if(m.face) react(v, m.face); v.msg.textContent = m.text; v.msg.className = 'msg ' + m.cls; v.msg.style.opacity = 1; v.msgT = 2.2; }
  }

  // ---- camera: behind the kart, swinging round to the front after the finish
  var camLoc = {}, tq = {p:new T.Vector3(), t:new T.Vector3(), n:new T.Vector3(), u:new T.Vector3()}, vF = new T.Vector3(), vU = new T.Vector3(), vP = new T.Vector3(), vL = new T.Vector3();
  function camUpdate(G, v, dt){
    var k = v.kart, t = k;
    if(k.out){ t = null; G.order.forEach(function(q){ if(!t && !q.out) t = q; }); t = t || k; }
    var a = Math.min(1, 7*dt);
    if(t.rail){ var q = G.tr.at(t.s, t.d, 0, tq); vF.copy(q.t); vU.copy(q.u); v.camH = Math.atan2(q.t.x, q.t.z); }
    else { var want = t.h + (t.drift ? -t.drift.dir*0.18 : 0); if(t.finished && !G.battle){ v.orbit = Math.min(Math.PI*0.86, v.orbit + dt*1.2); } else v.orbit = 0; if(t.spin > 0) want = v.camH - v.orbit; v.camH += wrapA(want + v.orbit - v.camH)*Math.min(1, (t.finished ? 3 : 6.5)*dt); vF.set(Math.sin(v.camH), 0, Math.cos(v.camH)); vU.set(0, 1, 0); }
    v.F.lerp(vF, t.rail || v.wasRail ? a : 1).normalize(); v.U.lerp(vU, a).normalize(); v.wasRail = t.rail ? 0.6 : Math.max(0, (v.wasRail || 0) - dt);
    var sc = 0.75 + 0.25*t.scale, dist = 7.6*sc*(v.cam.aspect < 1 ? 1.15 : 1), hgt = 3.3*sc;
    var tall = t.model && t.model.info.big ? 1 : 0; if(tall){ dist += 1.4*sc; hgt += 0.8*sc; }   // the Smash Truck is tall: the camera sits a little further back and higher
    // look behind: while the button is held the camera sits in front of the kart and faces back at the chasers. A cut,
    // not a swing (a camera whipping round is what makes people queasy), softened by a very short push-in.
    var lk = (k === t && k.inp.look && !k.finished && !k.out && G.state !== 'done' && G.state !== 'end') ? 1 : 0, sgn = lk ? -1 : 1;
    if(lk !== (v.lookOn || 0)){ v.lookOn = lk; v.lookE = FK.reduced ? 1 : 0; }
    v.lookE = Math.min(1, (v.lookE == null ? 1 : v.lookE) + dt/0.16); var le = 1 - (1 - v.lookE)*(1 - v.lookE);
    dist *= 0.7 + 0.3*le; if(lk){ dist *= 0.92; hgt *= 0.95; }
    vP.set(t.x, t.y, t.z);
    if(v.cy == null) v.cy = t.y; v.cy += (t.y - v.cy)*Math.min(1, (t.rail ? 30 : 9)*dt); if(Math.abs(v.cy - t.y) > 6) v.cy = t.y;
    if(!t.rail) vP.y = v.cy;
    v.cam.position.copy(vP).addScaledVector(v.F, -dist*sgn).addScaledVector(v.U, hgt);
    if(lk && !t.rail){
      // the camera is now out in front of the kart: keep it on the road side of walls and above the ground ahead
      var tr = G.tr, cp = v.cam.position, tries = 0, okPos = false;
      while(!okPos && tries++ < 4){
        if(tr.arena){ var ad = tr.def; okPos = ad.shape === 'round' ? Math.hypot(cp.x, cp.z) < ad.r - 0.6 : (Math.abs(cp.x) < ad.hx - 0.6 && Math.abs(cp.z) < ad.hz - 0.6); }
        else { tr.locate(cp.x, cp.z, t.idx, camLoc, 10); okPos = tr.nowalls || Math.abs(camLoc.d) < camLoc.lim + 0.3; if(okPos && cp.y < camLoc.y + 1.5 && Math.abs(camLoc.y - t.y) < 8) cp.y = camLoc.y + 1.5; }
        if(!okPos){ dist *= 0.6; cp.copy(vP).addScaledVector(v.F, dist).addScaledVector(v.U, hgt + (7.6*sc - dist)*0.12); }
      }
    }
    if(G.shake > 0 && !FK.reduced && k === t){ v.cam.position.x += (Math.random() - 0.5)*G.shake*0.8; v.cam.position.y += (Math.random() - 0.5)*G.shake*0.8; }
    vL.copy(vP).addScaledVector(v.F, 5*sgn).addScaledVector(v.U, (lk ? 1.2 : 1.5) + tall*0.6);
    v.cam.up.copy(v.U);
    if(lk && t.rail){ var rq = G.tr.at(t.s + dist, t.d, hgt*0.8, tq); v.cam.position.copy(rq.p); v.cam.up.copy(rq.u); vL.copy(vP).addScaledVector(v.U, 1); }   // on the loop-the-loop the road bends up ahead: ride the camera along the road itself so it cannot cut through it
    v.cam.lookAt(vL);
    var fov = v.baseFov + (t.boost > 0 && !FK.reduced ? 9 : 0); v.fov += (fov - v.fov)*Math.min(1, 5*dt); if(Math.abs(v.cam.fov - v.fov) > 0.05){ v.cam.fov = v.fov; v.cam.updateProjectionMatrix(); }
  }

  // ---- starting and stopping a race
  A.start = function(cfg){
    A.show('loading');
    setTimeout(function(){ FK.whenPeople(function(){
      A.stop(true);
      cfg.devs = A.devices(cfg.players.length);
      var G = A.race = new FK.Race(cfg); A.paused = false; acc = 0;
      buildHud(G); A.show(null); FK.music(cfg.def.music || 'race'); frame.style.backgroundImage = 'none';
      if(FK.debug) window.__game = {G:G, A:A, App:A, FK:FK};
    }); }, 60);
  };
  A.stop = function(keepUi){
    if(A.race){ A.race.dispose(); A.race = null; }
    A.views = []; hud.style.display = 'none'; hud.style.visibility = ''; $('touch').style.display = 'none'; $('pauseB').style.display = 'none'; touchIn.on = false; FK.engine(0, false);
    renderer.setScissorTest(false); renderer.clear(); frame.style.backgroundImage = '';
    if(!keepUi) FK.music('menu');
  };
  // A still picture of the race as it stands, from behind and above one kart: the results screen puts it behind the
  // dancing winner. Returns a data URL, or null if anything goes wrong (the garage picture is used then).
  A.snapshot = function(k){
    var G = A.race; if(!G || !k) return null;
    try{
      var c = A.snapCam || (A.snapCam = new T.PerspectiveCamera(58, 1, 1, 1400)), sn = Math.sin(k.h), cs = Math.cos(k.h);
      c.aspect = A.fw/A.fh; c.updateProjectionMatrix(); c.up.set(0, 1, 0); c.position.set(k.x - sn*15 + cs*5, k.y + 9, k.z - cs*15 - sn*5); c.lookAt(k.x + sn*10, k.y + 1, k.z + cs*10);
      G.tr.sky.position.x = c.position.x; G.tr.sky.position.z = c.position.z; G.tr.sky.position.y = c.position.y - 40;
      renderer.setScissorTest(false); renderer.setViewport(0, 0, A.fw, A.fh); renderer.clear(); renderer.render(G.scene, c);
      return cv.toDataURL('image/jpeg', 0.72);
    }catch(e){ return null; }
  };
  A.backdrop = function(url){ frame.style.backgroundImage = url ? 'url(' + url + ')' : ''; };
  A.pause = function(p){ if(!A.race || A.race.state === 'done') return; A.paused = p; hud.style.visibility = p ? 'hidden' : ''; if(p){ A.show('pause'); FK.engine(0, false); } else A.show(null); };
  $('pauseB').addEventListener('click', function(){ A.pause(true); });

  // ---- garage preview: one kart on a turntable, drawn over the garage picture
  var PV = A.preview = {scene:new T.Scene(), cam:new T.PerspectiveCamera(36, 1, 0.5, 100), on:false, model:null, rect:[0, 0, 0.5, 1], spin:0.6};
  PV.scene.add(new T.HemisphereLight('#ffffff', '#8a8f9a', 2.2)); var pl = new T.DirectionalLight('#fff4dc', 2.2); pl.position.set(4, 8, 6); PV.scene.add(pl);
  (function(){ var b = new FK.Batch(); b.cyl(3.1, 0.3, 0, -0.15, 0, '#f2c400').cyl(2.8, 0.32, 0, -0.14, 0, '#3a3f48'); PV.scene.add(b.mesh()); })();
  PV.set = function(prof, dance){ PV.last = [prof, dance]; PV.dance = dance == null ? -1 : dance; PV.t = 0; if(PV.model){ PV.scene.remove(PV.model.group); FK.freeKart(PV.model); } if(PV.dance >= 0){ var cp = {cheer:true}; for(var ck in prof) cp[ck] = prof[ck]; prof = cp; } PV.model = FK.makeKart(prof); PV.model.shadow.visible = false; PV.scene.add(PV.model.group); };
  FK.peopleReady.then(function(ok){ if(ok && PV.model && !PV.model.person && PV.last && FK.FAMILY.indexOf(PV.last[0].racer) >= 0){ var ry = PV.model.group.rotation.y; PV.set(PV.last[0], PV.last[1]); PV.model.group.rotation.y = ry; } });   // the family models arrived after the preview was made
  if(FK.modelsReady) FK.modelsReady.then(function(){ if(FK.kartsOK && PV.model && PV.last){ var ry = PV.model.group.rotation.y; PV.set(PV.last[0], PV.last[1]); PV.model.group.rotation.y = ry; } });   // and so did the Blender kart bodies
  PV.show = function(on, rect){ PV.on = on; if(rect) PV.rect = rect; if(!on){ renderer.setScissorTest(false); renderer.clear(); } };

  // ---- main loop
  var DQ = new URLSearchParams(location.search), last = 0, acc = 0, STEP = 1/60, fpsT = 0, fpsN = 0; A.fps = 60;
  function loop(now){
    requestAnimationFrame(loop);
    var dt = Math.min(0.1, (now - last)/1000 || 0); last = now;
    fpsT += dt; fpsN++; if(fpsT > 1){ A.fps = fpsN/fpsT; fpsT = 0; fpsN = 0; }
    var G = A.race;
    padMenus(dt, !G || A.paused || G.state === 'done'); padHint(G);
    if(G){
      if(!A.paused){
        A.views.forEach(function(v){ if(v.kart.inp.itemTap){ touchIn.itemTap = true; v.kart.inp.itemTap = false; } readInput(v, dt); });
        acc += dt; var n = 0, maxN = 5;
        if(FK.debug && DQ.has('auto')) G.humans.forEach(function(h){ h.autoH = true; });
        if(FK.debug && DQ.get('speed')){ acc = STEP*(+DQ.get('speed')); maxN = 40; }
        while(acc >= STEP && n < maxN){ G.step(STEP); acc -= STEP; n++; A.views.forEach(function(v){ v.kart.inp.item = 0; v.kart.inp.horn = 0; }); }
        if(n === maxN) acc = 0;
        pushMsgs(G);
        A.views.forEach(function(v){ camUpdate(G, v, dt); updateHud(G, v, dt); });
        var k0 = G.humans[0]; FK.engine(clamp(Math.abs(k0.speed)/45, 0, 1), G.state === 'run' && !k0.out);
      }
      renderer.setScissorTest(true);
      A.views.forEach(function(v){
        var y = A.fh - v.y - v.h; renderer.setViewport(v.x, y, v.w, v.h); renderer.setScissor(v.x, y, v.w, v.h);
        G.tr.sky.position.x = v.cam.position.x; G.tr.sky.position.z = v.cam.position.z; G.tr.sky.position.y = v.cam.position.y - 40;
        renderer.clear(); renderer.render(G.scene, v.cam);
      });
      if(A.views.length === 3){ var gx = A.fw/2, tv = A.tvCam || (A.tvCam = new T.PerspectiveCamera(50, 1, 1, 1400)), lead = G.order[0]; tv.aspect = (A.fw/2)/(A.fh/2); tv.updateProjectionMatrix(); tv.position.set(lead.x - 18, lead.y + 46, lead.z - 18); tv.up.set(0, 1, 0); tv.lookAt(lead.x, lead.y, lead.z); renderer.setViewport(gx, 0, A.fw/2, A.fh/2); renderer.setScissor(gx, 0, A.fw/2, A.fh/2); renderer.clear(); renderer.render(G.scene, tv); }
    } else if(PV.on && PV.model){
      if(PV.dance >= 0){ PV.t += dt; FK.dance(PV.model, PV.dance, PV.t, FK.reduced); } else { PV.model.group.rotation.y += dt*PV.spin; FK.spinWheels(PV.model, 0, 0, performance.now()/1000); }
      var r = PV.rect, x = r[0]*A.fw, w = r[2]*A.fw, h = r[3]*A.fh, y2 = A.fh - r[1]*A.fh - h;
      renderer.setScissorTest(true); renderer.setViewport(x, y2, w, h); renderer.setScissor(x, y2, w, h); renderer.clear();
      PV.cam.aspect = w/h; PV.cam.fov = PV.cam.aspect < 1 ? 46 : 36; PV.cam.updateProjectionMatrix(); PV.cam.position.set(0, 2.9, (PV.cam.aspect < 1.25 ? 10.4 : 8.2)*(PV.dance >= 0 ? 1.12 : 1)); PV.cam.lookAt(0, PV.dance >= 0 ? 1.15 : 0.9, 0);
      renderer.render(PV.scene, PV.cam);
    }
    pressed = {};
  }
  // prompts switch to controller buttons once a controller is used, and back when the screen or keyboard is
  ['pointerdown', 'keydown'].forEach(function(ev){ window.addEventListener(ev, function(){ if(A.padMode){ A.padMode = false; document.documentElement.classList.remove('pad'); } }, true); });
  var hintEl = FK.el('div', '', '', frame), hintKey = ''; hintEl.id = 'padhint';
  function gl(c, t){ return '<b class="gl g' + c + '">' + c + '</b> ' + t; }
  function padHint(G){
    var key = !A.padMode ? '' : (G && !A.paused && G.state !== 'done') ? ((G.state === 'count' || G.time < 7) ? 'race' : '') : 'menu';
    if(key === hintKey) return; hintKey = key; hintEl.style.display = key ? 'block' : 'none';
    hintEl.innerHTML = key === 'race' ? 'Stick steer &nbsp; ' + gl('A', 'gas') + ' &nbsp; ' + gl('B', 'brake') + ' &nbsp; <b class="gl gR">RB</b> drift &nbsp; ' + gl('X', 'item') + ' &nbsp; <b class="gl gR">Back</b> look behind &nbsp; <b class="gl gR">Start</b> pause' : 'Stick or D-pad move &nbsp; ' + gl('A', 'choose') + ' &nbsp; ' + gl('B', 'back');
  }
  A.boot = function(){ resize(); requestAnimationFrame(loop); };
})();

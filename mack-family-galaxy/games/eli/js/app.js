// ELI: RUN FOR THE PLANET - the app: screen layout, saving, controls (keyboard, controller, touch), the main loop.
'use strict';
(function(){
  var $ = function(s){ return document.querySelector(s); }, clamp = EL.clamp;
  var frame = $('#frame'), cv = $('#c'), hudEl = $('#hud'), root = document.documentElement;
  var A = EL.A = {fw:1, fh:1, turn:false, race:null, paused:false, cur:null, views:[], prev:null};
  if(EL.touch) root.classList.add('touch');

  // ---- saved progress
  var DEF = {laces:0, upg:[0, 0, 0, 0, 0], medals:{}, vl:{}, best:{}, tt:{}, won:0, shoes:[1], shoe:0, gear:['band', 'none'], gearOn:'band', top:0, shorts:8, bib:7, trail:1, fails:{}, endless:0, seenPre:{}, seenPost:{}, total:0};
  if(EL.q('reset') !== null) EL.del('save');
  var S = EL.S = EL.load('save', {}); for(var k in DEF) if(S[k] === undefined) S[k] = JSON.parse(JSON.stringify(DEF[k]));
  if(EL.q('unlock') !== null){ S.won = 20; S.laces = Math.max(S.laces, 5000); }
  if(EL.q('upg') !== null){ var un = clamp(+EL.q('upg') || 0, 0, 5); S.upg = [un, un, un, un, un]; }   // test hook
  EL.saveS = function(){ EL.save('save', S); };
  // ---- Smash Mode: a secret unlock shared by the whole library (key mfg-smash). ?smash=1 / ?smash=0 force it for testing.
  EL.smashKey = function(){ try{ return localStorage.getItem('mfg-smash') === '1'; }catch(e){ return false; } };
  EL.smash = EL.q('smash') !== null ? EL.q('smash') !== '0' : EL.smashKey();
  EL.unlockSmash = function(){ try{ localStorage.setItem('mfg-smash', '1'); }catch(e){} EL.smash = true; };
  EL.suitOn = function(){ return !!(EL.smash && S.suit); };   // the Smash Suit only works while Smash Mode is unlocked
  EL.medalPts = function(){ var n = 0; for(var id in S.medals) n += S.medals[id]; return n; };
  EL.allGold = function(){ return EL.RACES.every(function(r){ return S.medals[r.id] === 3; }); };
  // what a runner can do: training + who they are + shoes
  EL.stats = function(id, pi){
    var u = S.upg, f = EL.FAMBOOST[id] || [0, 0, 0, 0, 0], shoe = EL.SHOES[S.shoe] || EL.SHOES[0], pk = shoe.k, perk = {};
    if(pk) perk[pk] = true;
    var st = {top:9.4 + 0.3*u[0] + f[0], stamMax:100 + 14*(u[1] + f[1]), accel:u[2] + f[2], jumpV:9.2 + 0.32*(u[3] + f[3]), kick:u[4] + f[4], perk:perk};
    if(pk === 'accel') st.accel += 1.5; if(pk === 'speed') st.top += 0.2; if(pk === 'jump') st.jumpV += 0.8; if(pk === 'moon') st.stamMax += 12;
    if(pk === 'gold'){ st.top += 0.15; st.stamMax += 10; st.jumpV += 0.3; st.accel += 0.5; }
    var tr = EL.TRAILS[S.trail]; st.trail = tr && tr.c;
    st.look = {shoe:shoe.color, bib:pi ? S.bib + 1 : S.bib};
    if(id === 'eli'){ st.look.top = EL.COLORS[S.top]; st.look.shorts = EL.COLORS[S.shorts]; st.look.band = null; st.look.gear = S.gearOn; st.look.trim = S.top === 7 ? 0x1f4fd0 : 0xffd21f; }
    // the Smash Suit (any runner): never out of breath, a higher top speed, purple with green sleeves and legs
    if(EL.suitOn()){ st.smash = true; st.top += 1.2; st.look.top = 0x7b2ff7; st.look.shorts = 0x5f22c9; st.look.sleeves = 0x3ddc4a; st.look.legs = 0x3ddc4a; st.look.trim = 0x3ddc4a; }
    return st;
  };

  // ---- renderer and layout
  var renderer = null;
  try{ renderer = new T.WebGLRenderer({canvas:cv, antialias:!EL.touch, alpha:true, powerPreference:'high-performance'}); }catch(e){ renderer = null; }
  if(renderer){ renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, EL.touch ? 1.5 : 2)); renderer.setClearColor(0x000000, 0); }
  var scene = new T.Scene(), cams = [new T.PerspectiveCamera(62, 1, 0.4, 7000), new T.PerspectiveCamera(62, 1, 0.4, 7000)];
  EL.scene = scene; EL.renderer = renderer;
  function layout(){
    var w = window.innerWidth, h = window.innerHeight;
    A.turn = EL.touch && h > w*1.05; root.classList.toggle('turn', A.turn);
    A.fw = A.turn ? h : w; A.fh = A.turn ? w : h;
    frame.style.setProperty('--u', (Math.min(A.fh, A.fw*0.56)/100) + 'px');
    if(renderer) renderer.setSize(A.fw, A.fh, false);
    setViews(); A.dirty = true;
  }
  function setViews(){
    var n = A.views.length; if(!n) return;
    var u = Math.min(A.fh, A.fw*0.56)/100;
    A.views.forEach(function(v, i){
      v.x = Math.round(A.fw*i/n); v.w = Math.round(A.fw/n); v.y = 0; v.h = A.fh; v.cam.aspect = v.w/v.h; v.cam.updateProjectionMatrix();
      v.box.style.left = (100*i/n) + '%'; v.box.style.width = (100/n) + '%'; v.box.style.setProperty('--v', (n > 1 ? Math.min(u, v.w*0.56/56) : u) + 'px');
      v.box.style.setProperty('--pl', i === 0 ? 'var(--sl)' : '0px'); v.box.style.setProperty('--pr', i === n - 1 ? 'var(--sr)' : '0px');
    });
  }
  window.addEventListener('resize', layout); window.addEventListener('orientationchange', function(){ setTimeout(layout, 200); });

  // ---- screens
  var SCR = EL.SCR = {};   // id -> {build(arg), back(), hint, bg, preview}
  EL.show = function(id, arg){
    var all = document.querySelectorAll('.scr'), i;
    for(i = 0; i < all.length; i++) all[i].classList.remove('on');
    A.cur = id; A.over = null;
    if(!id){ setHint(''); return; }
    var sc = SCR[id], elx = $('#s-' + id);
    if(sc && sc.build) sc.build(elx, arg);
    elx.classList.add('on');
    frame.style.backgroundImage = sc && sc.bg === false ? 'none' : (EL.img('bg-menu') ? 'url(' + EL.img('bg-menu') + ')' : 'none');
    setHint(sc && sc.hint !== undefined ? sc.hint : '<i class="gl gA">A</i> Pick &nbsp; <i class="gl gB">B</i> Back');
    if(!sc || !sc.preview) EL.preview(null);
    focusFirst(elx); A.dirty = true;
  };
  // a box on top of the current screen (pause, questions)
  EL.over = function(id, arg){ var elx = $('#s-' + id); if(!id){ if(A.over) $('#s-' + A.over).classList.remove('on'); A.over = null; if(A.cur) focusFirst($('#s-' + A.cur)); return; } A.over = id; if(SCR[id] && SCR[id].build) SCR[id].build(elx, arg); elx.classList.add('on'); focusFirst(elx); };
  EL.back = function(){ var id = A.over || A.cur, sc = SCR[id]; if(sc && sc.back){ EL.sfx('back'); sc.back(); } };
  function setHint(html){ var p = $('#padhint'); p.innerHTML = html; p.classList.toggle('on', !!html); }
  EL.setHint = setHint;
  // ask a yes/no question
  EL.ask = function(text, yes, no, onYes, onNo){
    SCR.ask = {build:function(elx){ elx.innerHTML = '<div class="box"><p class="sub" style="max-width:26em"></p><button class="btn go" data-f="1"></button><button class="btn alt"></button></div>'; var b = elx.querySelectorAll('button'); elx.querySelector('p').textContent = text; b[0].textContent = yes; b[1].textContent = no;
      b[0].onclick = function(){ EL.sfx('click'); EL.over(null); if(onYes) onYes(); }; b[1].onclick = function(){ EL.sfx('back'); EL.over(null); if(onNo) onNo(); }; if(!no) b[1].style.display = 'none'; },
      back:function(){ EL.over(null); if(onNo) onNo(); }};
    EL.over('ask');
  };

  // ---- focus for controller and keyboard menus
  function focusables(){ var host = $('#s-' + (A.over || A.cur)); if(!host) return []; var list = host.querySelectorAll('button:not(:disabled)'), out = []; for(var i = 0; i < list.length; i++){ if(list[i].offsetParent !== null) out.push(list[i]); } return out; }
  function setFocus(b, quiet){ var old = document.querySelector('.gpf'); if(old) old.classList.remove('gpf'); A.focus = b; if(!b) return; if(A.padMode) b.classList.add('gpf'); try{ b.focus({preventScroll:false}); }catch(e){} if(b.scrollIntoView && A.padMode) try{ b.scrollIntoView({block:'nearest', inline:'nearest'}); }catch(e2){} if(b.onfocusnav && !quiet) b.onfocusnav(); }
  function focusFirst(host){ var f = host.querySelector('button[data-f]:not(:disabled)') || host.querySelector('button:not(:disabled)'); setFocus(f, false); }
  EL.setFocus = setFocus;
  function nav(dx, dy){
    if(A.turn){ var t = dx; dx = -dy; dy = t; }   // the frame is turned on its side
    var list = focusables(); if(!list.length) return;
    var cur = A.focus && list.indexOf(A.focus) >= 0 ? A.focus : null;
    if(!cur){ setFocus(list[0]); return; }
    var r = cur.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2, best = null, bs = 1e9, side = cur.classList.contains('stop');
    for(var i = 0; i < list.length; i++){ var b = list[i]; if(b === cur) continue; var q = b.getBoundingClientRect(), x = q.left + q.width/2, y = q.top + q.height/2, ax = (x - cx)*dx + (y - cy)*dy, off = dx ? Math.max(0, Math.max(q.top - r.bottom, r.top - q.bottom)) : Math.max(0, Math.max(q.left - r.right, r.left - q.right));
      if(ax < 4) continue; var sc = ax + off*2.2 + (Math.abs((x - cx)*dy) + Math.abs((y - cy)*dx))*0.05;
      if(off > 0 && !side && b.parentNode === cur.parentNode) sc += 1e5;   // in a grid of buttons, one in the same row or column wins over a wide one in the next row
      if(sc < bs){ bs = sc; best = b; } }
    if(best){ setFocus(best); EL.sfx('click'); }
  }
  function press(){ var b = A.focus; if(b && !b.disabled && document.body.contains(b) && b.offsetParent !== null) b.click(); else { var l = focusables(); if(l.length) setFocus(l[0]); } }
  function padMode(on){ if(A.padMode === on) return; A.padMode = on; root.classList.toggle('pad', on); if(!on){ var old = document.querySelector('.gpf'); if(old) old.classList.remove('gpf'); } else if(A.focus) A.focus.classList.add('gpf'); }
  window.addEventListener('pointerdown', function(){ padMode(false); }, true);

  // ---- controls
  var keys = {}, ctl = [mk(), mk()], edge = [{}, {}];
  function mk(){ return {steer:0, sprint:false, jump:false, slide:false, use:false, tap:false}; }
  var KA = {left:['KeyA'], right:['KeyD'], jump:['KeyW', 'Space'], slide:['KeyS'], sprint:['ShiftLeft', 'KeyX'], use:['KeyE', 'KeyQ']},
      KB = {left:['ArrowLeft'], right:['ArrowRight'], jump:['ArrowUp'], slide:['ArrowDown'], sprint:['ShiftRight', 'Slash', 'Numpad0'], use:['Enter', 'Period']};
  function held(list){ for(var i = 0; i < list.length; i++) if(keys[list[i]]) return true; return false; }
  function inRace(){ return A.race && !A.paused && !A.over; }
  window.addEventListener('keydown', function(e){
    var c = e.code; if(e.ctrlKey || e.metaKey || e.altKey) return;
    if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'Tab', 'Backspace'].indexOf(c) >= 0) e.preventDefault();
    if(e.repeat){ if(!inRace() && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(c) >= 0){ /* fall through to move */ } else return; }
    keys[c] = true; EL.audio();
    if(inRace()){
      if(c === 'Escape' || c === 'KeyP'){ EL.pause(true); return; }
      var two = A.race.humans.length > 1, sets = [KA, KB];
      for(var s = 0; s < 2; s++){ var pi = two ? s : 0, K = sets[s]; if(K.jump.indexOf(c) >= 0){ edge[pi].jump = true; } if(K.slide.indexOf(c) >= 0) edge[pi].slide = true; if(K.use.indexOf(c) >= 0) edge[pi].use = true; if(K.sprint.indexOf(c) >= 0) edge[pi].tap = true; }
      return;
    }
    if(c !== 'Escape') padMode(true);
    if(c === 'ArrowLeft' || c === 'KeyA') nav(-1, 0); else if(c === 'ArrowRight' || c === 'KeyD') nav(1, 0); else if(c === 'ArrowUp' || c === 'KeyW') nav(0, -1); else if(c === 'ArrowDown' || c === 'KeyS') nav(0, 1);
    else if(c === 'Enter' || c === 'Space'){ press(); }
    else if(c === 'Escape' || c === 'Backspace') EL.back();
  });
  window.addEventListener('keyup', function(e){ keys[e.code] = false; });
  window.addEventListener('blur', function(){ keys = {}; if(inRace() && A.race.state === 'run') EL.pause(true); });
  document.addEventListener('visibilitychange', function(){ if(document.hidden && inRace()) EL.pause(true); });

  // controllers (real ones, and phones joined through pad/host.js, which show up as more controllers)
  var padPrev = {}, navT = 0, navDir = '';
  function pads(){ try{ return navigator.getGamepads ? navigator.getGamepads() : []; }catch(e){ return []; } }
  function padList(){ var g = pads(), out = []; for(var i = 0; i < g.length; i++) if(g[i] && g[i].connected !== false && g[i].buttons && g[i].buttons.length) out.push(g[i]); return out; }
  function padKey(p){ return p.mackpad ? 'v' + p.player : 'r' + p.index; }
  function bt(p, i){ var b = p.buttons[i]; return !!b && (b.pressed || b.value > 0.5); }
  function padState(p){
    var st = {a:bt(p, 0), b:bt(p, 1), x:bt(p, 2), y:bt(p, 3), lb:bt(p, 4), rb:bt(p, 5), lt:bt(p, 6), rt:bt(p, 7), start:bt(p, 9), up:bt(p, 12) || p.axes[1] < -0.55, down:bt(p, 13) || p.axes[1] > 0.55, left:bt(p, 14) || p.axes[0] < -0.55, right:bt(p, 15) || p.axes[0] > 0.55};
    var ax = p.axes[0] || 0, m = Math.abs(ax);
    // a tilted phone: nothing happens near level, then it eases in, so a hand that is not quite steady does not wobble the runner
    if(p.mackpad && A.tilt) st.ax = m < 0.18 ? 0 : (ax < 0 ? -1 : 1)*Math.pow((m - 0.18)/0.82, 1.35);
    else st.ax = m > 0.16 ? ax : 0;
    if(bt(p, 14)) st.ax = -1; if(bt(p, 15)) st.ax = 1;
    st.any = st.a || st.b || st.x || st.y || st.start || st.up || st.down || st.left || st.right;
    return st;
  }
  // who runs with which controller. One player: the controller (or phone) used last. Two players: phone 1 and phone 2 when
  // two phones have joined, otherwise the first two controllers (real ones come before phones).
  function racers(list, two){
    if(!two){ var lp = window.MackPad && list.length > 1 ? MackPad.lastPad() : null; return [lp && list.indexOf(lp) >= 0 ? lp : list[0]]; }
    var ph = list.filter(function(p){ return p.mackpad; }); if(ph.length >= 2) return [ph[0], ph[1]];
    return [list[0], list[1]];
  }
  function pollPads(dt){
    var list = padList(), prev = padPrev, next = {}, sts = [], i, st, pv;
    for(i = 0; i < list.length; i++){ st = sts[i] = padState(list[i]); next[padKey(list[i])] = st; if(st.any){ padMode(true); EL.gesture = true; EL.audio(); } }
    padPrev = next;
    A.padSteer[0] = A.padSteer[1] = 0; A.padSprint[0] = A.padSprint[1] = false;
    if(inRace()){
      var who = racers(list, A.race.humans.length > 1); A.padWho = who;
      for(i = 0; i < list.length; i++){ if(sts[i].start && !(prev[padKey(list[i])] || {}).start){ EL.pause(true); return; } }   // anyone can pause
      for(i = 0; i < list.length; i++){
        var pi = who.indexOf(list[i]); if(pi < 0) continue; st = sts[i]; pv = prev[padKey(list[i])] || {};
        if(st.a && !pv.a) edge[pi].jump = true; if((st.b && !pv.b) || (st.down && !pv.down)) edge[pi].slide = true; if((st.y && !pv.y) || (st.lb && !pv.lb) || (st.lt && !pv.lt)) edge[pi].use = true; if((st.x && !pv.x) || (st.rt && !pv.rt)) edge[pi].tap = true;
        A.padSteer[pi] = st.ax; A.padSprint[pi] = st.x || st.rt || st.rb;
      }
    } else {
      // menus: every controller and phone can move, pick and go back
      var d = '', ok = false, bk = false, sta = false;
      for(i = 0; i < list.length; i++){ st = sts[i]; pv = prev[padKey(list[i])] || {}; if(!d) d = st.left ? 'l' : st.right ? 'r' : st.up ? 'u' : st.down ? 'd' : ''; if(st.a && !pv.a) ok = true; if(st.b && !pv.b) bk = true; if(st.start && !pv.start) sta = true; }
      if(d){ if(d !== navDir){ navDir = d; navT = 0.4; go(d); } else { navT -= dt; if(navT <= 0){ navT = 0.16; go(d); } } } else navDir = '';
      if(ok) press(); else if(bk) EL.back(); else if(sta){ if(A.paused) EL.pause(false); else press(); }
    }
  }
  function go(d){ if(d === 'l') nav(-1, 0); else if(d === 'r') nav(1, 0); else if(d === 'u') nav(0, -1); else nav(0, 1); }
  A.padSteer = [0, 0]; A.padSprint = [false, false];

  // ---- phones as controllers (pad/host.js). Buttons style: a gamepad with this game's words on it. Tilt style: tilt the
  // phone to steer, with two big buttons for Jump and Slide. In the menus the phone always shows a plain menu pad.
  A.padWho = []; A.tilt = !!EL.load('tilt', false);
  var PADCFG = {sticks:1, labels:{0:'Jump', 1:'Slide', 2:'Sprint', 3:'Use', 4:'Use', 5:'Sprint', 9:'Pause', ls:'Steer'}},
      TILTCFG = {gas:[0], gasLabel:'Jump', brake:[1], brakeLabel:'Slide', buttons:[{b:3, label:'Use', side:'l'}, {b:7, label:'Sprint', side:'r'}]};
  EL.phoneStyle = function(tilt){
    if(tilt !== undefined){ A.tilt = !!tilt; EL.save('tilt', A.tilt); }
    if(window.MackPad) MackPad.set({layout:A.tilt ? 'wheel' : 'gamepad'});
    return A.tilt;
  };
  if(window.MackPad) MackPad.init({layout:A.tilt ? 'wheel' : 'gamepad', pad:PADCFG, wheel:TILTCFG,
    playing:function(){ return !!(A.race && !A.paused && !A.over && !A.race.ended && !$('#loading').classList.contains('on')); }});
  // a buzz and a flash on the phone of the player it happened to (pi: 0 or 1)
  EL.padFx = function(pi, kind, text){
    if(!window.MackPad) return; var p = A.padWho[pi]; if(!p || !p.mackpad) return;
    if(kind === 'trip') MackPad.send(p.player, {rumble:[90, 50, 140], flash:'miss'});
    else if(kind === 'item') MackPad.send(p.player, {rumble:40, flash:'#ffd23f', text:text || ''});
    else if(kind === 'use') MackPad.send(p.player, {flash:'hit'});
  };

  // touch
  var tch = {steer:0, sprint:false}, steerEl = $('#tsteer'), knob = $('#tknob'), steerId = null;
  function steerAt(e){ var r = steerEl.getBoundingClientRect(), v = A.turn ? (e.clientY - r.top - r.height/2)/(r.height/2) : (e.clientX - r.left - r.width/2)/(r.width/2); v = clamp(v/0.62, -1, 1); tch.steer = v; knob.style.left = (50 + v*31) + '%'; }
  steerEl.addEventListener('pointerdown', function(e){ steerId = e.pointerId; try{ steerEl.setPointerCapture(e.pointerId); }catch(er){} steerAt(e); e.preventDefault(); });
  steerEl.addEventListener('pointermove', function(e){ if(e.pointerId === steerId) steerAt(e); });
  function steerEnd(e){ if(e.pointerId === steerId){ steerId = null; tch.steer = 0; knob.style.left = '50%'; } }
  steerEl.addEventListener('pointerup', steerEnd); steerEl.addEventListener('pointercancel', steerEnd);
  function tbtn(id, down, up){ var b = $(id); b.addEventListener('pointerdown', function(e){ e.preventDefault(); b.classList.add('act'); try{ b.setPointerCapture(e.pointerId); }catch(er){} EL.audio(); down(); }); var end = function(){ b.classList.remove('act'); if(up) up(); }; b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('click', function(e){ e.preventDefault(); }); }
  tbtn('#tjump', function(){ edge[0].jump = true; }); tbtn('#tslide', function(){ edge[0].slide = true; }); tbtn('#titem', function(){ edge[0].use = true; });
  tbtn('#tsprint', function(){ tch.sprint = true; edge[0].tap = true; }, function(){ tch.sprint = false; });
  $('#bpause').addEventListener('click', function(){ if(A.race) EL.pause(true); });
  frame.addEventListener('contextmenu', function(e){ e.preventDefault(); });

  function readControls(){
    var two = A.race.humans.length > 1, i;
    for(i = 0; i < 2; i++){
      var c = ctl[i], e = edge[i], st = 0, sp = false;
      if(two){ var K = i === 0 ? KA : KB; if(held(K.left)) st -= 1; if(held(K.right)) st += 1; sp = held(K.sprint); }
      else if(i === 0){ if(held(KA.left) || held(KB.left)) st -= 1; if(held(KA.right) || held(KB.right)) st += 1; sp = held(KA.sprint) || held(KB.sprint); st += tch.steer; sp = sp || tch.sprint; }
      st += A.padSteer[i] || 0; sp = sp || A.padSprint[i];
      c.steer = clamp(st, -1, 1); c.sprint = sp; c.jump = !!e.jump; c.slide = !!e.slide; c.use = !!e.use; c.tap = !!e.tap;
      e.jump = e.slide = e.use = e.tap = false;
    }
  }

  // ---- starting and stopping a race
  EL.startRace = function(cfg){
    $('#loading').classList.add('on'); EL.show(null); EL.preview(null);
    var begin = function(){ setTimeout(function(){
      if(A.race){ A.race.dispose(); A.race = null; }
      var n = cfg.chars.length; hudEl.innerHTML = ''; A.views = [];
      for(var i = 0; i < n; i++){ var box = document.createElement('div'); box.className = 'vp'; hudEl.appendChild(box); A.views.push({cam:cams[i], box:box}); }
      setViews(); cfg.views = A.views;
      A.race = new EL.Race(cfg, scene); A.race.auto = EL.q('auto') !== null; A.paused = false; A.lastCfg = cfg;
      hudEl.classList.add('on'); $('#touch').classList.toggle('on', n === 1); $('#bpause').classList.add('on');
      frame.style.backgroundImage = 'none'; edge = [{}, {}];
      EL.music(cfg.def.music || 'home');
      $('#loading').classList.remove('on');
    }, 60); };
    if(EL.whenModels) EL.whenModels(begin); else begin();
  };
  EL.endRace = function(){ if(A.race){ A.race.dispose(); A.race = null; } hudEl.classList.remove('on'); hudEl.innerHTML = ''; $('#touch').classList.remove('on'); $('#bpause').classList.remove('on'); A.views = []; A.paused = false; A.dirty = true; if(renderer){ renderer.setScissorTest(false); renderer.setViewport(0, 0, A.fw, A.fh); renderer.clear(); } };
  EL.hideHud = function(){ hudEl.classList.remove('on'); $('#touch').classList.remove('on'); $('#bpause').classList.remove('on'); };
  EL.pause = function(on){ if(!A.race || A.race.ended) return; A.paused = on; if(on){ EL.over('pause'); EL.music(null, true); } else { EL.over(null); EL.show(null); EL.music(EL.musicName()); edge = [{}, {}]; keys = {}; } };

  // ---- a little 3D runner beside the menus
  var pscene = new T.Scene(), pcam = new T.PerspectiveCamera(32, 1, 0.1, 50), prig = null, pkey = '', pgen = -1;
  pscene.add(new T.HemisphereLight(0xffffff, 0x8090b0, 1.7)); var pl = new T.DirectionalLight(0xffffff, 1.6); pl.position.set(2, 4, 3); pscene.add(pl);
  var pdisc = new T.Mesh(new T.CylinderGeometry(0.95, 1.05, 0.12, 28), new T.MeshLambertMaterial({color:0x2a5ae0})); pdisc.position.y = -0.07; pscene.add(pdisc);
  // p: {id, rect:[x0, y0, x1, y1] as fractions of the screen, pose}
  EL.preview = function(p){
    A.prev = p; A.dirty = true; if(!p) return;
    var st = EL.CH[p.id].look ? EL.stats(p.id, 0) : null, key = p.id + JSON.stringify(st ? st.look : 0) + (EL.modelFor ? EL.modelFor(p.id) : '');
    if(key !== pkey){ if(prig) pscene.remove(prig.root); prig = EL.makeRunner(p.id, {look:st ? st.look : null}); if(prig.shadow) prig.shadow.visible = false; pscene.add(prig.root); pkey = key; }
  };

  // ---- main loop
  var last = 0, ptime = 0;
  function tick(t){
    requestAnimationFrame(tick);
    var dt = Math.min(0.05, (t - last)/1000 || 0.016); last = t;
    pollPads(dt);
    if(!renderer) return;
    if(A.race){
      if(!A.paused && !A.over){ readControls(); A.race.update(dt, ctl); }
      renderer.setScissorTest(A.views.length > 1);
      for(var i = 0; i < A.views.length; i++){ var v = A.views[i]; A.race.preView(A.race.views[i]); renderer.setViewport(v.x, 0, v.w, v.h); if(A.views.length > 1) renderer.setScissor(v.x, 0, v.w, v.h); renderer.render(scene, v.cam); }
    } else if(A.prev && prig){
      if(pgen !== EL.modelGen){ pgen = EL.modelGen; EL.preview(A.prev); }   // a model arrived: swap the stand-in for it
      ptime += dt; var p = A.prev, x0 = p.rect[0]*A.fw, y0 = p.rect[1]*A.fh, w = (p.rect[2] - p.rect[0])*A.fw, h = (p.rect[3] - p.rect[1])*A.fh;
      renderer.setScissorTest(false); renderer.setViewport(0, 0, A.fw, A.fh); renderer.clear();
      prig.root.rotation.y = p.spin === false ? 0.5 : ptime*0.7; prig.pose(p.pose || 'run', ptime*9, ptime, 0.3, 0.3);
      var hh = (prig.h ? Math.max(1.3, prig.h) : prig.kind === 'skitter' ? 1.3 : (EL.CH[p.id].look ? EL.CH[p.id].look.h : 1.8)) + 0.2;
      pcam.aspect = w/h; pcam.position.set(0, hh*0.62, 3.3 + hh*1.5); pcam.lookAt(0, hh*0.5, 0); pcam.updateProjectionMatrix();
      renderer.setViewport(x0, A.fh - y0 - h, w, h); renderer.render(pscene, pcam);
    } else if(A.dirty){ A.dirty = false; renderer.setScissorTest(false); renderer.setViewport(0, 0, A.fw, A.fh); renderer.clear(); }
  }
  EL.boot = function(){ layout(); requestAnimationFrame(tick); };
  window.__game = EL;
})();

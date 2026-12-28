// Babcock Branches: game controller support for every game, in one shared file.
// Each game page loads this with <script src="../../gamepad.js" data-game="folder">.
// It reads the controller and turns it into what the game already understands:
//  - "keys" play: sticks and buttons press the game's own keyboard keys;
//  - "cursor" play: the left stick moves an on-screen pointer and A presses, holds and drags like a finger.
// Start screens and menus always use the pointer (the d-pad hops from button to button there).
(function(){
  'use strict';
  var me = document.currentScript, game = me && me.getAttribute('data-game');
  function st(h){ try{ return window[h].state(); }catch(e){ return null; } }
  function hook(h, f, a, b){ try{ window[h][f](a, b); }catch(e){} }
  var WASD = ['KeyA', 'KeyD', 'KeyW', 'KeyS'], ARR = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  // Buttons (standard layout): 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 Back, 9 Start, 12-15 d-pad up/down/left/right.
  // play: true while the game wants keys.  move: keys for the left stick and d-pad.  look: right stick.
  // keys: buttons while playing with keys.  cur: extra buttons while using the pointer.  dpad: d-pad sends arrow keys in pointer play.
  var CFG = {
    andy:{play:1, move:WASD, look:function(x, y, dt){ hook('__andy', 'look', -x*2.4*dt, -y*1.7*dt); }, keys:{0:'Space', 7:'Space', 5:'Space', 9:'KeyM'},
      cur:{1:function(){ ['shopX', 'bookX'].forEach(function(id){ var b = document.getElementById(id); if(b && b.offsetParent) b.click(); }); }},
      help:'left stick walks, right stick aims, hold A or RT to spray, Start for the menu.'},
    dom:{play:1, move:WASD, look:function(x, y, dt){ hook('__dom', 'look', -x*2.6*dt, -y*1.8*dt); }, keys:{0:'Space', 7:'Space', 4:'KeyQ', 5:'KeyE', 2:'KeyZ', 6:'KeyZ', 3:'KeyE', 9:function(){ hook('__dom', 'menu'); }},
      help:'left stick walks, right stick aims, A or RT shoots, LB and RB change weapon, X zooms the sniper, Start for the menu.'},
    bethany:{play:1, move:WASD, nodpad:1, look:ARR, keys:{0:'Space', 2:'KeyF', 7:'KeyF', 1:'KeyE', 3:'KeyR', 6:'KeyR', 4:'KeyQ', 5:'Digit1', 12:'Digit2', 13:'KeyC', 14:'KeyM', 15:'KeyJ', 9:'KeyJ'}, cur:{1:'Escape', 9:'Escape'},
      help:'left stick walks, right stick looks, A jumps, X or RT attacks, Y casts, B talks, LB potion, RB sword or bow, d-pad up next spell, Start for the journal (B closes it).'},
    courtnee:{play:1, move:ARR, keys:{0:'Space', 2:'KeyZ', 1:'KeyX', 3:'KeyQ', 7:'KeyZ', 9:'Escape'},
      help:'stick or d-pad runs, A jumps, hold X to gulp, B swallows or uses a power, Y drops it, Start for the menu.'},
    siren:{play:function(){ var s = st('__siren'); return !!s && s.mode === 'run'; }, move:ARR, keys:{0:'Space', 1:'KeyB', 9:'KeyB'}, cur:{9:'Enter', 3:'Enter'},
      help:'draw and build with the pointer (left stick, hold A), Start begins the run; then the stick runs, A jumps and B goes back to building.'},
    megan:{play:function(){ var s = st('__megan'); return !!s && s.mode === 'cat'; }, move:ARR, keys:{0:'Space', 2:'KeyX', 1:'Escape', 9:'Escape'}, cur:{1:'Escape', 2:'Space', 3:'Enter', 9:'Escape'},
      help:'left stick moves the pointer, A taps and drags, B closes. As Krillan: stick moves, A jumps, X uses, B changes back.'},
    sarah:{play:function(){ var s = st('__sarah'); return !!s && s.mode === 'ride' && !!s.ride && !s.ride.over; }, move:['F13', 'F14', 'F15', 'ArrowDown'], keys:{0:'Space', 1:'ArrowDown', 2:'ArrowDown', 9:'Escape'},
      help:'A hops (hold for a big jump), hold B or X to duck, Start leaves the ride. Left stick moves the pointer for menus, the stable and the course builder.'},
    bryn:{dpad:1, cur:{2:'Space', 3:'Enter', 4:'KeyA', 5:'KeyD', 6:'Digit1', 7:'Digit4', 9:'Escape'}, help:'X is the big tap button (leap, vault, let go, bounce). The d-pad is the arrow keys: lean, tricks, jump and slide. LB and RB also lean left and right. In Chalk and Stretch the four buttons are LT, LB, RB, RT. Left stick moves the pointer and A taps or holds (ribbon, shooing). Start goes back to the events.'},
    'j-ton':{cur:{2:'Space', 1:'Space', 3:'Enter', 5:'Enter', 9:'Escape'}, help:'left stick aims, A punches (hold for a MEGA PUNCH), X or B blocks, Y unleashes the STORM, Start goes back to the islands.'},
    damien:{dpad:1, cur:{2:'KeyC', 9:'Escape'}, help:'left stick moves the pointer, A taps cards, lawn and bolts, X grabs a bolt, d-pad up and down moves Damien between lanes, Start goes back to the nights.'},
    luke:{cur:{2:'Digit1', 3:'Digit2', 5:'Digit3', 9:'Escape'}, help:'left stick aims, A throws and builds, X Thunder Hammer, Y War Horn, RB Shield Wall, Start goes back to the battles.'},
    caden:{cur:{2:'Space', 1:'Escape', 9:'Escape'}, help:'left stick moves the pointer, A taps and drags wires, X flips the POWER, Start for the menu.'},
    jacob:{cur:{2:'Space', 3:'KeyR', 1:'Escape', 9:'Escape'}, snap:function(){ try{ return window.__jacob.spots(); }catch(e){ return null; } },
      help:'left stick moves the pointer, A taps and drags, the d-pad jumps between parts, gadgets and aliens, hold X to throw wrenches, Y reboots a sleeping gadget, Start for the menu.'},
    shannon:{cur:{2:'Space', 1:'Escape', 9:'Escape'}, help:'left stick moves the pointer, A taps, hold A or X to tiptoe, Start goes back to the map.'},
    lindsey:{cur:{2:'Space', 5:'Space', 1:'Escape', 9:'Escape'}, help:'left stick moves the pointer, A taps, holds, drags and rubs, X or RB puffs the sleepy gas, Start goes back to the shifts.'},
    tim:{cur:{1:'Escape', 9:'Escape'}, help:'left stick moves the pointer, A taps, holds and drags to haunt, Start for the menu.'},
    library:{menu:1, help:'d-pad or left stick picks a game, A opens it, B closes, right stick scrolls.', cur:{1:'Escape'}}
  };
  var C = CFG[game]; if(!C || !navigator.getGamepads) return;
  var DEAD = .22, frame = null, cur = null, note = null, cx = 0, cy = 0, shown = false, used = false, forced = false;
  var held = {}, prev = [], downEl = null, overEl = null, mode = 'cursor', last = 0, hadPad = false, dpT = 0, dpDir = -1, blocked = {};

  // ----- keys -----
  function keyName(c){ if(/^Key/.test(c)) return c.slice(3).toLowerCase(); if(/^Digit/.test(c)) return c.slice(5); if(c === 'Space') return ' '; return c; }
  function fire(type, code){ var e; try{ e = new KeyboardEvent(type, {code:code, key:keyName(code), bubbles:true, cancelable:true}); }catch(x){ return; } (document.body || document).dispatchEvent(e); }
  function setKey(code, on){ if(!!held[code] === !!on) return; if(on){ held[code] = 1; fire('keydown', code); } else { delete held[code]; fire('keyup', code); } }
  function releaseKeys(){ Object.keys(held).forEach(function(c){ setKey(c, false); }); }

  // ----- pointer -----
  function rect(){ if(C.menu) return {left:0, top:0, right:innerWidth, bottom:innerHeight, width:innerWidth, height:innerHeight};   // a scrolling page: the pointer stays in the window
    frame = frame || document.getElementById('frame') || document.body; return frame.getBoundingClientRect(); }
  function turned(){ return document.documentElement.classList.contains('turn'); }
  function ptr(type, el, pressed){
    if(!el) return; var o = {bubbles:true, cancelable:true, composed:true, view:window, clientX:cx, clientY:cy, screenX:cx, screenY:cy, pointerId:1, pointerType:'mouse', isPrimary:true, button:type === 'pointermove' ? -1 : 0, buttons:pressed ? 1 : 0};
    try{ el.dispatchEvent(new PointerEvent(type, o)); }catch(x){}
  }
  function under(){ var e = document.elementFromPoint(cx, cy); return e || document.body; }
  function showCur(v){ if(!cur) return; if(shown !== v){ shown = v; cur.style.display = v ? 'block' : 'none'; } if(v) cur.style.transform = 'translate(' + (cx - 14) + 'px,' + (cy - 14) + 'px)' + (downEl ? ' scale(.8)' : ''); }
  function press(){ downEl = under(); ptr('pointerdown', downEl, true); }
  function release(){
    var el = downEl; downEl = null; if(!el) return; ptr('pointerup', el, false);
    var now = under(); if(el.tagName !== 'CANVAS' && (now === el || el.contains(now) || now.contains(el))){ var t = now.closest ? (now.closest('button,a,input,select,label,summary') || now) : now; if(t.tagName === 'INPUT' && /text|search|^$/.test(t.type || '')) t.focus(); else if(t.click) t.click(); }
  }
  function moveBy(gx, gy){   // gx, gy are in the game's own left-right / up-down, so a sideways (turned) phone still works
    var r = rect(), dx = gx, dy = gy; if(turned()){ dx = -gy; dy = gx; }
    cx = Math.max(r.left + 2, Math.min(r.right - 2, cx + dx)); cy = Math.max(r.top + 2, Math.min(r.bottom - 2, cy + dy));
    if(downEl) ptr('pointermove', downEl, true); else { var u = under(); if(u !== overEl){ overEl = u; } ptr('pointermove', u, false); }
  }
  function overlay(){ return document.querySelector('#bbphov.on, .ov.on, #dlg.on'); }
  // hop to the nearest button in a direction (d: 0 up, 1 down, 2 left, 3 right, in the game's own directions)
  function hop(d, pts){   // pts: extra spots inside the game picture, as [x, y] in the canvas's own pixels (a game's CFG.snap gives them)
    var vx = d === 2 ? -1 : d === 3 ? 1 : 0, vy = d === 0 ? -1 : d === 1 ? 1 : 0, t; if(turned()){ t = vx; vx = -vy; vy = t; }
    var best = null, bs = 1e9, list = document.querySelectorAll('button:not([disabled]), a[href], input, select, [data-pad]');
    for(var i = 0; i < list.length; i++){ var el = list[i], r = el.getBoundingClientRect(); if(r.width < 4 || r.height < 4) continue;
      var mx = r.left + r.width/2, my = r.top + r.height/2, top = document.elementFromPoint(mx, my), off = C.menu && d < 2 && (my < 0 || my > innerHeight) && !document.querySelector('.veil.on');   // on a scrolling page, buttons past the edge count too
      if(!off && (!top || !(top === el || el.contains(top)))) continue;
      var dx = mx - cx, dy = my - cy, along = dx*vx + dy*vy, across = Math.abs(dx*vy) + Math.abs(dy*vx); if(along < 6 || (C.menu && across > along*(d < 2 ? 2.5 : 1))) continue;   // on the library page, not to something far off to the side
      var s = along + across*2.2; if(s < bs){ bs = s; best = [mx, my, off ? el : null]; } }
    if(pts){ var cv = document.querySelector('#frame canvas') || document.querySelector('canvas'), q = cv && cv.getBoundingClientRect(), tn = turned();
      for(i = 0; q && i < pts.length; i++){ mx = tn ? q.right - pts[i][1]*q.width/cv.height : q.left + pts[i][0]*q.width/cv.width; my = tn ? q.top + pts[i][0]*q.height/cv.width : q.top + pts[i][1]*q.height/cv.height;
        dx = mx - cx; dy = my - cy; along = dx*vx + dy*vy; across = Math.abs(dx*vy) + Math.abs(dy*vx); if(along < 6) continue; s = along + across*2.2; if(s < bs){ bs = s; best = [mx, my]; } } }
    if(best && best[2]){ best[2].scrollIntoView({block:'center'}); r = best[2].getBoundingClientRect(); best = [r.left + r.width/2, r.top + r.height/2]; }
    if(best){ cx = best[0]; cy = best[1]; moveBy(0, 0); return true; } return false;
  }
  function scrollBy(dy){ var e = under(); while(e && e !== document.body){ if(e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)){ e.scrollTop += dy; return; } e = e.parentElement; }
    var o = overlay(), l = o ? [o].concat([].slice.call(o.querySelectorAll('*'))) : [];   // pointer is not over a list: scroll the open screen's own list
    for(var i = 0; i < l.length; i++){ e = l[i]; if(e.scrollHeight > e.clientHeight + 4 && e.clientHeight > 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)){ e.scrollTop += dy; return; } }
    window.scrollBy(0, dy); }

  // ----- on-screen bits -----
  function build(){
    if(cur) return; var s = document.createElement('style');
    s.textContent = '#bbcur{position:fixed;left:0;top:0;width:28px;height:28px;margin:0;border-radius:50%;border:3px solid #fff;background:rgba(255,196,0,.55);box-shadow:0 0 0 2px rgba(0,0,0,.65),0 2px 8px rgba(0,0,0,.5);pointer-events:none;z-index:2147483646;display:none;box-sizing:border-box}' +
      '#bbcur:after{content:"";position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:50%;background:#000}' +
      '#bbpadnote{position:fixed;left:50%;top:8px;transform:translateX(-50%);max-width:92vw;background:rgba(12,16,28,.92);color:#fff;font:600 14px/1.35 system-ui,sans-serif;padding:8px 14px;border-radius:12px;border:2px solid #ffc400;z-index:2147483647;pointer-events:none;text-align:center;transition:opacity .4s;opacity:0}' +
      'html.turn #bbpadnote{left:100%;top:50%;max-width:80vh;transform:translate(-50%,-50%) rotate(90deg) translateY(calc(50% + 8px))}' +
      '.bbpadhelp{display:block;margin-top:.35em;font-size:.92em;opacity:.95}';
    document.head.appendChild(s);
    cur = document.createElement('div'); cur.id = 'bbcur'; document.body.appendChild(cur);
    note = document.createElement('div'); note.id = 'bbpadnote'; document.body.appendChild(note);
    var r = rect(); cx = r.left + r.width/2; cy = r.top + r.height/2;
  }
  var noteT = 0;
  function say(t){ build(); note.textContent = t; note.style.opacity = '1'; clearTimeout(noteT); noteT = setTimeout(function(){ note.style.opacity = '0'; }, 5000); }
  var helpN = 0;
  function helpLine(on){
    var old = document.querySelector('.bbpadhelp'), t = document.getElementById('title');
    if(!on){ if(old){ var h = old.parentNode, kb = h.querySelector('.bbpadkb'); if(kb){ while(kb.firstChild) h.insertBefore(kb.firstChild, kb); kb.remove(); } old.remove(); } return; }
    if(old){   // no room for both sets of instructions: show the controller ones in place of the keyboard ones
      if(++helpN % 30 === 0 && t && t.clientHeight && t.scrollHeight > t.clientHeight + 2 && !old.parentNode.querySelector('.bbpadkb')){ var hp = old.parentNode, w = document.createElement('span'); w.className = 'bbpadkb'; w.style.display = 'none'; while(hp.firstChild && hp.firstChild !== old) w.appendChild(hp.firstChild); hp.insertBefore(w, old); old.style.marginTop = '0'; }
      return; }
    if(!t) return; var host = null, bs = t.querySelectorAll('b');
    for(var i = 0; i < bs.length; i++) if(/how to play/i.test(bs[i].textContent)){ host = bs[i].parentNode; break; }
    if(!host) host = t.querySelector('p'); if(!host) return;
    var sp = document.createElement('span'); sp.className = 'bbpadhelp'; sp.innerHTML = '<b>\uD83C\uDFAE Controller:</b> ' + C.help + ' On menus the d-pad hops between buttons and A picks.'; host.appendChild(sp);
  }

  // a real mouse or finger takes over: hide the pointer until the controller is used again
  ['pointerdown', 'pointermove', 'touchstart'].forEach(function(ev){ window.addEventListener(ev, function(e){ if(e.isTrusted && shown){ used = false; showCur(false); } }, true); });

  function realPad(){ var l = navigator.getGamepads ? navigator.getGamepads() : [], best = null; for(var i = 0; i < l.length; i++){ var p = l[i]; if(p && p.connected !== false && p.buttons && p.buttons.length){ if(p.mapping === 'standard') return p; best = best || p; } } return best; }
  // A phone joined through phonepad.js counts as a controller too. With both, whichever was touched last is used.
  var usePhone = false;
  function busy(p){ for(var i = 0; i < p.buttons.length; i++){ var b = p.buttons[i]; if(b && (b.pressed || b.value > .5)) return true; } for(i = 0; i < 4; i++) if(Math.abs(p.axes[i] || 0) > .5) return true; return false; }
  function pad(){ var r = realPad(), ph = window.__bbphone && window.__bbphone.pad ? window.__bbphone.pad() : null; if(!ph || !r) return ph || r; var rb = busy(r), pb = busy(ph); if(pb && !rb) usePhone = true; else if(rb && !pb) usePhone = false; return usePhone ? ph : r; }
  function dz2(x, y){ x = x || 0; y = y || 0; var m = Math.hypot(x, y); if(m < DEAD) return [0, 0]; var k = Math.min(1, (m - DEAD)/(1 - DEAD))/m; return [x*k, y*k]; }   // round dead zone, so small diagonal pushes still count
  function loop(now){
    requestAnimationFrame(loop);
    var dt = Math.min(.05, (now - last)/1000 || 0); last = now;
    var p = document.hidden ? null : pad();
    if(!p){ if(hadPad){ hadPad = false; releaseKeys(); if(downEl) release(); showCur(false); helpLine(false); prev = []; } return; }
    if(!hadPad){ hadPad = true; build(); say('\uD83C\uDFAE Controller connected: ' + C.help); }
    helpLine(true);
    var B = [], i, any = false; for(i = 0; i < 16; i++){ var b = p.buttons[i]; B[i] = !!(b && (b.pressed || b.value > .5)); if(B[i]) any = true; }
    var L = dz2(p.axes[0], p.axes[1]), R = dz2(p.axes[2], p.axes[3]), lx = L[0], ly = L[1], rx = R[0], ry = R[1]; if(lx || ly || rx || ry) any = true;
    for(i = 0; i < 16; i++) if(blocked[i]){ if(B[i]) B[i] = false; else delete blocked[i]; }
    function edge(n){ return B[n] && !prev[n]; }
    if(C.play && edge(8)){ forced = !forced; say(forced ? 'Pointer on (Back button switches)' : 'Pointer off'); }
    var playing = C.play && !forced && !overlay() && (C.play === 1 || C.play()), m = playing ? 'keys' : 'cursor';
    if(m !== mode){ mode = m; releaseKeys(); if(downEl) release(); for(i = 0; i < 16; i++) if(B[i]){ blocked[i] = 1; B[i] = false; } prev = B.slice(); dpDir = -1; }   // buttons held across the switch must be let go first
    if(mode === 'keys'){
      showCur(false);
      var dp = !C.nodpad, mv = C.move;
      setKey(mv[0], lx < -.45 || (dp && B[14])); setKey(mv[1], lx > .45 || (dp && B[15])); setKey(mv[2], ly < -.45 || (dp && B[12])); setKey(mv[3], ly > .45 || (dp && B[13]));
      if(typeof C.look === 'function'){ if(rx || ry) C.look(rx, ry, dt); }
      else if(C.look){ setKey(C.look[0], rx < -.3); setKey(C.look[1], rx > .3); setKey(C.look[2], ry < -.4); setKey(C.look[3], ry > .4); }
      var want = {}, k; for(k in C.keys){ var v = C.keys[k]; if(typeof v === 'function'){ if(edge(+k)) v(); } else if(B[+k]) want[v] = 1; }
      for(k in C.keys){ v = C.keys[k]; if(typeof v === 'string') setKey(v, !!want[v]); }
    } else {
      if(any) used = true;
      var r = rect(), sp = Math.max(r.width, r.height)*.85, mag = Math.hypot(lx, ly);
      if(mag){ var f = sp*dt*(.35 + .65*mag); moveBy(lx*f, ly*f); }
      if(ry) scrollBy(ry*600*dt);
      // d-pad: hop between buttons on menus, arrow keys where the game uses them, small steps otherwise
      var d = B[12] ? 0 : B[13] ? 1 : B[14] ? 2 : B[15] ? 3 : -1, ov = overlay() || C.menu;
      if(C.dpad && !ov){ setKey('ArrowUp', B[12]); setKey('ArrowDown', B[13]); setKey('ArrowLeft', B[14]); setKey('ArrowRight', B[15]); }
      else if(d < 0) dpDir = -1;
      else { var go = false; if(d !== dpDir){ dpDir = d; dpT = .32; go = true; } else { dpT -= dt; if(dpT <= 0){ dpT = ov || C.snap ? .16 : .05; go = true; } }
        var snap = !ov && C.snap ? C.snap() : null;   // during play the d-pad can hop between the game's own spots
        if(go && !((ov || snap) && hop(d, snap))){ if(C.menu && d < 2) window.scrollBy(0, d ? 140 : -140); var stp = ov ? 0 : 22*r.width/960 || 22; if(stp) moveBy(d === 2 ? -stp : d === 3 ? stp : 0, d === 0 ? -stp : d === 1 ? stp : 0); } }
      if(edge(0)) press(); else if(!B[0] && prev[0] && downEl) release();
      var cm = C.cur || {}, w2 = {}, k2; for(k2 in cm){ var v2 = cm[k2]; if(typeof v2 === 'function'){ if(edge(+k2)) v2(); } else if(B[+k2]) w2[v2] = 1; }
      for(k2 in cm){ v2 = cm[k2]; if(typeof v2 === 'string') setKey(v2, !!w2[v2]); }
      showCur(used);
    }
    prev = B;
  }
  window.addEventListener('gamepadconnected', function(){ build(); });
  window.addEventListener('blur', function(){ releaseKeys(); if(downEl) release(); });
  function go(){ requestAnimationFrame(loop); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.__bbpad = {game:game, help:C.help, to:function(el){ if(!hadPad || !used || !el) return; var r = el.getBoundingClientRect(); cx = r.left + r.width/2; cy = r.top + r.height/2; moveBy(0, 0); },   // a page can put the pointer on a button it just showed
    state:function(){ return {mode:mode, x:cx, y:cy, shown:shown, held:Object.keys(held), down:!!downEl, pad:hadPad}; }};
})();

// Toby Rules the House - core: pictures, saving, sound, input and drawing helpers.
'use strict';
var T = {};
(function(){
  var $ = T.$ = function(id){ return document.getElementById(id); };
  T.debug = /[?&]debug/.test(location.search);
  T.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- pictures ----------
  var NAMES = ('walk-0 walk-1 walk-2 walk-3 zoom-0 zoom-1 zoom-2 zoom-3 nap-0 nap-1 nap-2 nap-3 sit wiggle leap climb balance land ' +
    'push bat carry inbox flop stretch stand front back face-sleepy face-wide face-stare f-smug f-hungry f-alarmed f-bliss f-chatter f-asleep ' +
    'o-collar o-bandana o-bowtie o-crown o-jersey o-mane o-cape o-partyhat p-gideon p-erica p-claire p-caleb p-corbin ' +
    'bed-gideon bed-erica bed-claire bed-caleb bed-corbin lap-gideon lap-erica lap-claire lap-caleb lap-corbin ' +
    'c-mouse c-cardinal c-bluejay c-butterfly c-dog c-squirrel v-robot v-monster v-off ' +
    'k-cup k-pen k-plant k-remote k-mail k-salt k-balm k-frame t-treat t-mouse t-yarn t-jingle t-wand t-catnip t-sock t-bowl ' +
    'n-bed n-basket n-box n-sill n-laptop n-clothes b-big b-medium b-shoe b-tissue b-bowl b-gift ' +
    'uc-stand uc-walk uc-sit uc-pet uc-wow uc-treat ' +
    'bg-living bg-kitchen bg-bedroom bg-kids bg-laundry bg-stairs bg-yard bg-street bg-night').split(' ');
  var IMG = T.IMG = {};
  T.load = function(done){
    var left = NAMES.length, total = left;
    NAMES.forEach(function(n){
      var im = new Image();
      im.onload = im.onerror = function(){ left--; $('lbar').style.width = (100*(total-left)/total) + '%'; if(!left) done(); };
      im.src = 'sprites/' + n + '.webp'; IMG[n] = im;
    });
  };
  T.ok = function(n){ var im = IMG[n]; return im && im.complete && im.naturalWidth > 0; };

  // ---------- saving ----------
  var KEY = 'ffgn-toby-save';
  var S = T.S = {treats:0, toys:{}, naps:{}, done:{}, gifts:{}, own:{}, wear:{head:'', neck:'', body:''}, bowl:0, bed:0, fav:0,
    mute:false, knocked:0, zooms:0, wish:null, seen:{}, ended:false};
  try{ var raw = localStorage.getItem(KEY); if(raw){ var o = JSON.parse(raw); for(var k in o) S[k] = o[k]; } }catch(e){}
  var saveT = 0;
  T.save = function(){ if(saveT) return; saveT = setTimeout(function(){ saveT = 0; try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }, 300); };
  T.count = function(o){ var n = 0; for(var k in o) if(o[k]) n++; return n; };
  // Uncle Courtnee's lap and his gift are bonuses: they never count toward the 20 nap spots or the 5 gifts
  T.napCount = function(){ return T.count(S.naps) - (S.naps['lap-courtnee'] ? 1 : 0); };
  T.giftCount = function(){ return T.count(S.gifts) - (S.gifts.jingle ? 1 : 0); };

  // ---------- sound (all made in code) ----------
  var AC = null, master = null;
  function ac(){
    if(!AC){ try{ AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = S.mute ? 0 : 0.5; master.connect(AC.destination); }catch(e){ AC = null; } }
    if(AC && AC.state === 'suspended') AC.resume();
    return AC;
  }
  T.wake = ac;
  T.setMute = function(m){ S.mute = m; if(master) master.gain.value = m ? 0 : 0.5; $('bMute').textContent = m ? '🔇' : '🔊'; T.save(); };
  function tone(f, d, type, v, f2, at){
    var a = AC; if(!a || S.mute) return; var t = a.currentTime + (at || 0);
    var o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if(f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
  }
  var nbuf = null;
  function noise(d, v, freq, at){
    var a = AC; if(!a || S.mute) return; var t = a.currentTime + (at || 0);
    if(!nbuf){ nbuf = a.createBuffer(1, a.sampleRate, a.sampleRate); var ch = nbuf.getChannelData(0); for(var i = 0; i < ch.length; i++) ch[i] = Math.random()*2 - 1; }
    var s = a.createBufferSource(); s.buffer = nbuf; s.loop = true; var fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = freq || 1200;
    var g = a.createGain(); g.gain.setValueAtTime(v || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + d + 0.02);
  }
  T.tone = function(f, d, type, v, f2, at){ if(ac()) tone(f, d, type, v, f2, at); };
  var SFX = {
    meow:function(){ tone(520, 0.16, 'sawtooth', 0.10, 760); tone(760, 0.34, 'sawtooth', 0.10, 430, 0.15); tone(1040, 0.3, 'sine', 0.06, 700, 0.12); },
    mew:function(){ tone(700, 0.18, 'triangle', 0.12, 900); },
    purr:function(){ for(var i = 0; i < 10; i++) noise(0.05, 0.18, 160, i*0.07); },
    coin:function(){ tone(880, 0.07, 'square', 0.07); tone(1320, 0.12, 'square', 0.07, 0, 0.06); },
    toy:function(){ [660, 880, 1100, 1320].forEach(function(f, i){ tone(f, 0.12, 'triangle', 0.13, 0, i*0.07); }); },
    jump:function(){ tone(300, 0.14, 'sine', 0.12, 560); },
    land:function(){ noise(0.07, 0.12, 300); },
    knock:function(){ tone(180, 0.08, 'square', 0.12, 90); noise(0.12, 0.2, 900, 0.03); },
    crash:function(){ noise(0.3, 0.25, 2500); tone(140, 0.2, 'square', 0.1, 60); },
    flop:function(){ tone(260, 0.3, 'sine', 0.14, 110); noise(0.25, 0.08, 500, 0.2); },
    win:function(){ [523, 659, 784, 1047, 784, 1047].forEach(function(f, i){ tone(f, 0.16, 'triangle', 0.15, 0, i*0.11); }); },
    zoom:function(){ tone(200, 0.5, 'sawtooth', 0.09, 1200); noise(0.4, 0.1, 3000); },
    chirp:function(){ tone(2200, 0.06, 'sine', 0.08, 2900); tone(2600, 0.07, 'sine', 0.08, 2000, 0.08); },
    chat:function(){ for(var i = 0; i < 4; i++) tone(900 + (i%2)*200, 0.035, 'square', 0.07, 0, i*0.045); },
    bark:function(){ tone(210, 0.12, 'sawtooth', 0.16, 130); noise(0.1, 0.12, 800); },
    squeak:function(){ tone(1800, 0.09, 'sine', 0.1, 2600); },
    vac:function(){ noise(0.5, 0.14, 700); tone(110, 0.5, 'sawtooth', 0.05, 120); },
    tick:function(){ tone(1000, 0.03, 'square', 0.05); },
    no:function(){ tone(200, 0.15, 'square', 0.08, 150); },
    pop:function(){ tone(500, 0.06, 'sine', 0.14, 900); },
    snore:function(){ noise(0.5, 0.08, 220); },
    yay:function(){ [392, 523, 659].forEach(function(f, i){ tone(f, 0.3, 'triangle', 0.1, 0, i*0.02); }); noise(0.5, 0.06, 4000); },
    door:function(){ noise(0.08, 0.15, 600); tone(240, 0.08, 'square', 0.06, 180, 0.07); }
  };
  T.sfx = function(n){ if(!ac() || S.mute) return; try{ SFX[n](); }catch(e){} };
  // a small looping tune so the house is not silent; quiet and slow like an old cat
  var tune = {on:false, i:0, next:0, notes:[0,4,7,4, 5,9,12,9, 7,11,14,11, 5,9,7,4], id:0};
  T.music = function(on){
    tune.on = on; if(tune.id){ clearInterval(tune.id); tune.id = 0; }
    if(!on) return;
    tune.id = setInterval(function(){
      if(!AC || S.mute || document.hidden || T.musicHold) return;
      var n = tune.notes[tune.i % tune.notes.length]; tune.i++;
      tone(196*Math.pow(2, n/12), 0.5, 'triangle', 0.035);
      if(tune.i % 4 === 1) tone(98*Math.pow(2, tune.notes[(tune.i-1) % 16 - (tune.i-1) % 4]/12), 1.2, 'sine', 0.05);
    }, 420);
  };

  // ---------- canvas and layout ----------
  var cv = T.cv = $('c'), g = T.g = cv.getContext('2d');
  T.useCtx = function(c){ g = c || T.g; };
  var V = T.V = {w:0, h:0, x:0, y:0, s:1, VW:900, portrait:false, dpr:1, W:0, H:0};
  T.H = 450;
  T.resize = function(){
    var W = window.innerWidth, Hh = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W*dpr); cv.height = Math.round(Hh*dpr);
    V.dpr = dpr; V.W = W; V.H = Hh; V.portrait = Hh > W*1.15;
    V.x = 0; V.y = 0; V.w = W; V.h = V.portrait ? Math.round(Math.min(Hh*0.60, W*1.3)) : Hh;
    V.s = V.h/450; V.VW = V.w/V.s;
    document.body.classList.toggle('portrait', V.portrait);
    var tb = $('topbar'); tb.style.top = V.portrait ? (V.h + 12) + 'px' : '';
  };
  window.addEventListener('resize', T.resize); window.addEventListener('orientationchange', function(){ setTimeout(T.resize, 200); });

  // draw a picture with its bottom-centre at x,y. size: {h:} or {w:} in game units. flip mirrors it.
  T.spr = function(n, x, y, size, flip, alpha, rot){
    var im = IMG[n]; if(!T.ok(n)) return null;
    var h = size.h || size.w*im.naturalHeight/im.naturalWidth, w = size.w || size.h*im.naturalWidth/im.naturalHeight;
    if(size.sx){ w *= size.sx; } if(size.sy){ h *= size.sy; }
    g.save(); g.translate(x, y); if(rot){ g.translate(0, -h/2); g.rotate(rot); g.translate(0, h/2); } if(flip) g.scale(-1, 1);
    if(alpha != null) g.globalAlpha = alpha;
    g.drawImage(im, -w/2, -h, w, h); g.restore();
    return {w:w, h:h};
  };
  T.text = function(s, x, y, size, col, align, stroke){
    g.font = 'bold ' + size + 'px "Trebuchet MS","Segoe UI",system-ui,sans-serif'; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    if(stroke !== false){ g.lineWidth = Math.max(3, size/5); g.strokeStyle = stroke || 'rgba(40,22,10,.9)'; g.lineJoin = 'round'; g.strokeText(s, x, y); }
    g.fillStyle = col || '#fff'; g.fillText(s, x, y);
  };
  T.wrap = function(s, x, y, size, maxw, col, stroke){
    g.font = 'bold ' + size + 'px "Trebuchet MS","Segoe UI",system-ui,sans-serif';
    var words = s.split(' '), line = '', lines = [];
    words.forEach(function(w){ var t = line ? line + ' ' + w : w; if(g.measureText(t).width > maxw && line){ lines.push(line); line = w; } else line = t; });
    lines.push(line);
    lines.forEach(function(l, i){ T.text(l, x, y + i*size*1.2, size, col, 'center', stroke); });
    return lines.length;
  };
  T.rr = function(x, y, w, h, r){ g.beginPath(); g.moveTo(x+r, y); g.arcTo(x+w, y, x+w, y+h, r); g.arcTo(x+w, y+h, x, y+h, r); g.arcTo(x, y+h, x, y, r); g.arcTo(x, y, x+w, y, r); g.closePath(); };
  T.bubble = function(s, x, y, maxw){
    g.font = 'bold 15px "Trebuchet MS",system-ui,sans-serif';
    maxw = maxw || 200; var words = s.split(' '), line = '', lines = [];
    words.forEach(function(w){ var t = line ? line + ' ' + w : w; if(g.measureText(t).width > maxw && line){ lines.push(line); line = w; } else line = t; });
    lines.push(line);
    var w = 0; lines.forEach(function(l){ w = Math.max(w, g.measureText(l).width); }); w += 20; var h = lines.length*18 + 14;
    var bx = Math.max(T.camX + 6, Math.min(T.camX + V.VW - w - 6, x - w/2)), by = Math.max(6, y - h);
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#3a2415'; g.lineWidth = 2.5; T.rr(bx, by, w, h, 10); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x - 7, by + h - 1); g.lineTo(x, by + h + 10); g.lineTo(x + 7, by + h - 1); g.fillStyle = '#fffaf0'; g.fill();
    g.fillStyle = '#3a2415'; g.textAlign = 'left'; g.textBaseline = 'middle';
    lines.forEach(function(l, i){ g.fillText(l, bx + 10, by + 16 + i*18); });
  };
  T.camX = 0;
  // background picture covering a VW x 450 view, centred on focus (0..1 across the picture)
  T.bg = function(n, focus, dark){
    var im = IMG[n], VW = V.VW; if(!T.ok(n)){ g.fillStyle = '#6b5138'; g.fillRect(0, 0, VW, 450); return; }
    var w = Math.max(900, VW), h = w/2, x = (VW - w)*(focus == null ? 0.5 : focus), y = 450 - h;
    g.drawImage(im, x, y, w, h);
    if(dark){ g.fillStyle = 'rgba(20,12,30,' + dark + ')'; g.fillRect(0, 0, VW, 450); }
  };

  // ---------- input ----------
  var I = T.I = {l:false, r:false, u:false, d:false, jump:false, paw:false, stare:false, zoom:false,
    pJump:false, pPaw:false, pStare:false, pZoom:false, pUp:false, pDown:false, pL:false, pR:false, taps:[], ax:0, ay:0, any:false};
  var keys = {}, pressedQ = {}, touchBtn = {}, stick = {on:false, id:null, ax:0, ay:0}, padPrev = {};
  var MAP = {ArrowLeft:'l', KeyA:'l', ArrowRight:'r', KeyD:'r', ArrowUp:'u', KeyW:'u', ArrowDown:'d', KeyS:'d', Space:'jump', KeyX:'paw', KeyJ:'paw', Enter:'paw', KeyE:'paw',
    KeyC:'stare', KeyK:'stare', KeyZ:'zoom', ShiftLeft:'zoom', ShiftRight:'zoom'};
  window.addEventListener('keydown', function(e){
    if(e.code === 'Escape' || e.code === 'KeyP'){ if(T.onEsc) T.onEsc(); return; }
    var m = MAP[e.code]; if(!m) return;
    if(document.querySelector('.ov.on')) return;
    e.preventDefault(); if(!keys[m]) pressedQ[m] = true; keys[m] = true; ac();
  });
  window.addEventListener('keyup', function(e){ var m = MAP[e.code]; if(m) keys[m] = false; });
  window.addEventListener('blur', function(){ keys = {}; touchBtn = {}; stick.ax = stick.ay = 0; });
  function bindBtn(id, name){
    var el = $(id);
    function dn(e){ e.preventDefault(); ac(); if(!touchBtn[name]) pressedQ[name] = true; touchBtn[name] = true; el.classList.add('dn'); try{ el.setPointerCapture(e.pointerId); }catch(x){} }
    function up(e){ e.preventDefault(); touchBtn[name] = false; el.classList.remove('dn'); }
    el.addEventListener('pointerdown', dn); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', function(e){ e.preventDefault(); });
  }
  bindBtn('bJump', 'jump'); bindBtn('bPaw', 'paw'); bindBtn('bStare', 'stare'); bindBtn('bZoom', 'zoom');
  (function(){
    var el = $('stick'), kn = $('knob');
    function mv(e){
      var r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width/2), dy = e.clientY - (r.top + r.height/2), m = r.width/2 - 14, d = Math.hypot(dx, dy);
      if(d > m){ dx *= m/d; dy *= m/d; }
      stick.ax = dx/m; stick.ay = dy/m; kn.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }
    el.addEventListener('pointerdown', function(e){ e.preventDefault(); ac(); stick.on = true; stick.id = e.pointerId; try{ el.setPointerCapture(e.pointerId); }catch(x){} mv(e); });
    el.addEventListener('pointermove', function(e){ if(stick.on && e.pointerId === stick.id){ e.preventDefault(); mv(e); } });
    function end(e){ if(e.pointerId !== stick.id) return; stick.on = false; stick.ax = stick.ay = 0; kn.style.transform = ''; }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  })();
  cv.addEventListener('pointerdown', function(e){
    e.preventDefault(); ac();
    if(e.pointerType !== 'mouse') T.touchOn();
    I.taps.push({x:(e.clientX - V.x)/V.s, y:(e.clientY - V.y)/V.s, px:e.clientX, py:e.clientY});
  });
  window.addEventListener('touchstart', function(){ T.touchOn(); }, {passive:true, once:true});
  document.addEventListener('touchmove', function(e){ if(!e.target.closest || !e.target.closest('.card')) e.preventDefault(); }, {passive:false});
  document.addEventListener('gesturestart', function(e){ e.preventDefault(); });
  document.addEventListener('dblclick', function(e){ e.preventDefault(); });
  T.touchOn = function(){ document.body.classList.add('touch'); T.touch = true; };
  if(window.matchMedia && matchMedia('(pointer: coarse)').matches) T.touchOn();
  T.setLabels = function(j, p){ $('bJump').textContent = j || 'JUMP'; $('bPaw').textContent = p || 'PAW'; };

  // ---------- controller in menus: d-pad / stick moves a ring, A presses, B goes back ----------
  var nav = {dir:'', rep:0, top:null};
  function menuNav(gp, gx, gy){
    var tops = document.querySelectorAll('.ov.on'), top = tops[tops.length - 1];
    if(!top){ if(nav.top){ var o = document.querySelector('.gpf'); if(o) o.classList.remove('gpf'); nav.top = null; } return false; }
    var b = function(n){ return gp.buttons[n] && gp.buttons[n].pressed; };
    var els = Array.prototype.filter.call(top.querySelectorAll('button, a'), function(e){ return e.offsetParent !== null; });
    var cur = top.querySelector('.gpf'); if(cur && els.indexOf(cur) < 0) cur = null;
    function focus(e){ var o = document.querySelector('.gpf'); if(o) o.classList.remove('gpf'); if(e){ e.classList.add('gpf'); try{ e.scrollIntoView({block:'nearest'}); }catch(x){} } cur = e; nav.idx = els.indexOf(e); }
    if(nav.top !== top || !cur){ var same = nav.top === top; nav.top = top; var all = document.querySelector('.gpf'); if(all && all !== cur) all.classList.remove('gpf'); if(!cur && els.length) focus(els[same ? Math.min(nav.idx || 0, els.length - 1) : 0]); }
    var d = gy < -0.5 ? 'u' : gy > 0.5 ? 'd' : gx < -0.5 ? 'l' : gx > 0.5 ? 'r' : '', now = performance.now(), go = false;
    if(d !== nav.dir){ nav.dir = d; nav.rep = now + 380; go = !!d; } else if(d && now > nav.rep){ nav.rep = now + 150; go = true; }
    if(go && cur){
      var r = cur.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2, best = null, bs = 1e9;
      els.forEach(function(e){ if(e === cur) return; var q = e.getBoundingClientRect(), dx = q.left + q.width/2 - cx, dy = q.top + q.height/2 - cy;
        var main = d === 'u' ? -dy : d === 'd' ? dy : d === 'l' ? -dx : dx, side = (d === 'u' || d === 'd') ? Math.abs(dx) : Math.abs(dy);
        if(main < 4) return; var s = main + side*2.5; if(s < bs){ bs = s; best = e; } });
      if(!best && (d === 'u' || d === 'd')){ var i = els.indexOf(cur) + (d === 'd' ? 1 : -1); best = els[i]; }
      if(best){ focus(best); T.sfx('tick'); }
    }
    var A = b(0), B = b(1), St = b(9);
    if(A && !padPrev.jump && cur){ ac(); cur.click(); }
    if(B && !padPrev.back){ var bk = top.querySelector('#pClose, #mResume, #iNo, #rOk'); if(bk) bk.click(); }
    if(St && !padPrev.menu && T.onEsc) T.onEsc();
    padPrev.jump = A; padPrev.back = B; padPrev.paw = b(2) || B; padPrev.stare = b(3); padPrev.zoom = b(5) || b(7) || b(4); padPrev.menu = St;
    return true;
  }
  T.pad = false;
  // names of the controls for on-screen hints: touch, controller or keyboard
  T.kn = function(k){ var P = {jump:'A', paw:'X', stare:'Y', zoom:'RB'}, K = {jump:'SPACE', paw:'X', stare:'C', zoom:'Z'}; return T.pad ? 'Ⓐ Ⓧ Ⓨ RB'.split(' ')[['jump', 'paw', 'stare', 'zoom'].indexOf(k)] : K[k]; };

  var prevDir = {};
  T.pollInput = function(){
    var gp = null, pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for(var i = 0; i < pads.length; i++) if(pads[i] && pads[i].connected){ gp = pads[i]; break; }
    var gx = 0, gy = 0, gb = {};
    if(gp){
      gx = Math.abs(gp.axes[0]) > 0.3 ? gp.axes[0] : 0; gy = Math.abs(gp.axes[1]) > 0.3 ? gp.axes[1] : 0;
      var b = function(n){ return gp.buttons[n] && gp.buttons[n].pressed; };
      if(b(14)) gx = -1; if(b(15)) gx = 1; if(b(12)) gy = -1; if(b(13)) gy = 1;
      if(!T.pad && (gx || gy || gp.buttons.some(function(q){ return q && q.pressed; }))){ T.pad = true; document.body.classList.add('pad'); padPrev.jump = padPrev.back = padPrev.menu = padPrev.paw = true; }
      var inMenu = T.pad && menuNav(gp, gx, gy);
      if(inMenu){ gx = gy = 0; }
      else gb = {jump:b(0), paw:b(2) || b(1), stare:b(3), zoom:b(5) || b(7) || b(4), menu:b(9)};
      if(!inMenu) ['jump', 'paw', 'stare', 'zoom', 'menu'].forEach(function(k){ if(gb[k] && !padPrev[k]){ pressedQ[k] = true; ac(); } padPrev[k] = gb[k]; }); padPrev.back = b(1);
      if(pressedQ.menu){ pressedQ.menu = false; if(T.onEsc) T.onEsc(); }
    }
    I.ax = keys.l ? -1 : keys.r ? 1 : (Math.abs(stick.ax) > 0.25 ? stick.ax : gx);
    I.ay = keys.u ? -1 : keys.d ? 1 : (Math.abs(stick.ay) > 0.25 ? stick.ay : gy);
    var l = I.ax < -0.3, r = I.ax > 0.3, u = I.ay < -0.5, d = I.ay > 0.55;
    I.pL = l && !prevDir.l; I.pR = r && !prevDir.r; I.pUp = u && !prevDir.u; I.pDown = d && !prevDir.d;
    prevDir = {l:l, r:r, u:u, d:d}; I.l = l; I.r = r; I.u = u; I.d = d;
    ['jump', 'paw', 'stare', 'zoom'].forEach(function(k){
      I[k] = !!(keys[k] || touchBtn[k] || gb[k]);
      I['p' + k.charAt(0).toUpperCase() + k.slice(1)] = !!pressedQ[k]; pressedQ[k] = false;
    });
    I.any = I.pJump || I.pPaw || I.taps.length > 0;
  };
  T.clearInput = function(){ I.taps.length = 0; };
  T.flush = function(){ pressedQ = {}; I.taps.length = 0; I.pJump = I.pPaw = I.pStare = I.pZoom = I.pUp = I.pDown = I.pL = I.pR = I.any = false; };

  // little helpers
  T.rnd = function(a, b){ return a + Math.random()*(b - a); };
  T.clamp = function(v, a, b){ return v < a ? a : v > b ? b : v; };
  T.hash = function(s){ var h = 2166136261; for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000)/100000; };
  T.today = function(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate(); };
})();

// Babcock Branches: use a phone as the game controller.
// This file runs on the screen that shows the game (the library page and every game page).
// It adds a "Phone controller" button, shows a QR code and a 4-letter code, and once a phone has joined
// (the phone opens pad/ and connects straight to this page) it hands the phone's sticks and buttons to gamepad.js
// as if they were a normal controller.  The connection library is only loaded when pairing is used.
(function(){
  'use strict';
  var me = document.currentScript, BASE = me ? me.src.replace(/[^\/]*(\?.*)?$/, '') : '';
  // Pictures in pad/art/<name>.webp are used only when listed here (for this file: 'phone-icon', 'pair-frame').
  var ART = [];
  // where the QR square and the code letters sit on the pair-frame picture, as parts of its width and height
  var FRAME = {qr:[.208, .10, .584], code:[.125, .655, .75, .2]};
  function art(n){ return ART.indexOf(n) >= 0 ? BASE + 'pad/art/' + n + '.webp' : ''; }
  var LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';   // no vowels and no look-alikes, so codes never spell words
  var code = null, peer = null, conn = null, lastMsg = 0, wantOpen = false, tries = 0, fresh = false, resumed = false, status = 'off', why = '';
  var P = {id:'Phone controller', index:9, connected:true, mapping:'standard', timestamp:0, axes:[0, 0, 0, 0], buttons:[]};
  for(var i = 0; i < 17; i++) P.buttons.push({pressed:false, touched:false, value:0});
  function zero(){ P.axes[0] = P.axes[1] = P.axes[2] = P.axes[3] = 0; for(var i = 0; i < 17; i++){ P.buttons[i].pressed = P.buttons[i].touched = false; P.buttons[i].value = 0; } }
  function live(){ return !!(conn && conn.open && performance.now() - lastMsg < 3500); }
  function opts(){ try{ var o = JSON.parse(localStorage.getItem('bb-peer') || 'null'); if(o) return o; }catch(e){} return {}; }
  function load(src, test, cb){ if(test()){ cb(); return; } var s = document.createElement('script'); s.src = BASE + src; s.onload = function(){ cb(); }; s.onerror = function(){ cb('Could not load the connection code.'); }; document.head.appendChild(s); }
  function newCode(){ var c = ''; for(var i = 0; i < 4; i++) c += LETTERS[Math.floor(Math.random()*LETTERS.length)]; return c; }
  function remember(c){ try{ if(c) sessionStorage.setItem('bb-phone', c); else sessionStorage.removeItem('bb-phone'); }catch(e){} }
  function stored(){ try{ return sessionStorage.getItem('bb-phone'); }catch(e){ return null; } }
  function set(s, w){ status = s; why = w || ''; paint(); }
  function info(){ var b = window.__bbpad || {}; return {t:'hi', game:b.game || '', name:(document.title || 'Babcock Branches').slice(0, 60), help:(b.help || 'Left stick moves the pointer, A picks.').slice(0, 400)}; }

  // ----- connection -----
  function register(){
    load('vendor/peerjs.min.js?v=1', function(){ return !!window.Peer; }, function(err){
      if(err){ set('error', err); return; }
      if(peer){ try{ peer.destroy(); }catch(e){} peer = null; }
      var p; try{ p = new window.Peer('bbranch-' + code, opts()); }catch(e){ set('error', 'This browser cannot make the connection.'); return; }
      peer = p; set('starting');
      p.on('open', function(){ if(p !== peer) return; tries = 0; fresh = false; remember(code); set(live() ? 'connected' : 'waiting'); });
      p.on('connection', function(c){
        if(p !== peer) return;
        if(live()){ try{ c.close(); }catch(e){} return; }   // one phone at a time: a second phone is turned away while the first is still there
        if(conn){ try{ conn.close(); }catch(e){} }
        conn = c; lastMsg = performance.now();
        c.on('open', function(){ if(c !== conn) return; resumed = true; lastMsg = performance.now(); try{ c.send(info()); }catch(e){} set('connected'); if(wantOpen) setTimeout(function(){ if(wantOpen && status === 'connected') close(); }, 1600); });   // joined: show it for a moment, then get out of the way
        c.on('data', function(d){
          if(c !== conn || !d || d.length !== 5) return; lastMsg = performance.now();
          for(var i = 0; i < 4; i++){ var v = +d[i] || 0; P.axes[i] = Math.max(-1, Math.min(1, v/100)); }
          var m = d[4] >>> 0; for(i = 0; i < 17; i++){ var on = !!(m & (1 << i)); P.buttons[i].pressed = P.buttons[i].touched = on; P.buttons[i].value = on ? 1 : 0; }
          P.timestamp = lastMsg;
        });
        c.on('close', function(){ if(c !== conn) return; conn = null; zero(); if(status === 'connected') set('waiting'); });
        c.on('error', function(){ if(c !== conn) return; conn = null; zero(); if(status === 'connected') set('waiting'); });
      });
      p.on('disconnected', function(){ if(p !== peer) return; setTimeout(function(){ if(p === peer && !p.destroyed){ try{ p.reconnect(); }catch(e){} } }, 1500); });
      p.on('error', function(e){
        if(p !== peer) return; var t = e && e.type;
        if(t === 'unavailable-id'){
          if(fresh){ code = newCode(); register(); }                                  // somebody else has this code: take another
          else if(++tries < 14) setTimeout(function(){ if(p === peer) register(); }, 700);   // the page we just left may still hold it for a moment
          else { code = newCode(); fresh = true; remember(null); register(); set('error', 'Lost the phone. Scan the new code to join again.'); }
          return;
        }
        if(t === 'peer-unavailable') return;
        set('error', t === 'browser-incompatible' ? 'This browser cannot make the connection.' : t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed' ? 'Cannot reach the connection service. Check the internet on this device.' : 'Connection problem (' + (t || 'unknown') + ').');
      });
    });
  }
  function start(){ if(peer) return; code = stored(); fresh = !code; resumed = !!code; if(!code) code = newCode(); tries = 0; register(); }
  function stop(){ remember(null); zero(); if(conn){ try{ conn.send({t:'bye'}); }catch(e){} } var p = peer; peer = null; conn = null; code = null; setTimeout(function(){ if(p){ try{ p.destroy(); }catch(e){} } }, 150); set('off'); }
  // a phone that has gone quiet (asleep, out of range) lets go of everything
  setInterval(function(){ if(conn && performance.now() - lastMsg > 3500){ zero(); if(status === 'connected') set('waiting'); } else if(conn && conn.open && status === 'waiting' && live()) set('connected'); }, 500);
  window.addEventListener('pagehide', function(){ if(peer){ try{ peer.destroy(); }catch(e){} } });

  // ----- what you see -----
  var btn = null, chip = null, ov = null, els = {}, host = null;
  function css(){
    if(document.getElementById('bbphcss')) return; var s = document.createElement('style'); s.id = 'bbphcss';
    s.textContent =
      '#bbphov{position:absolute;inset:0;z-index:2147483000;background:rgba(8,3,18,.88);display:none;align-items:center;justify-content:center;font-family:"Trebuchet MS",system-ui,sans-serif;color:#f6e7c8;overflow:hidden}' +
      'body>#bbphov{position:fixed}#bbphov.on{display:flex}' +
      '#bbphov .card{flex:none;width:640px;height:340px;box-sizing:border-box;display:flex;gap:22px;align-items:center;padding:18px 22px;border-radius:18px;background:linear-gradient(160deg,#2a1548,#170a2c);border:3px solid #b6ff3c;box-shadow:0 12px 40px rgba(0,0,0,.7);transform-origin:50% 50%}' +
      '#bbphov .plate{flex:none;position:relative;width:240px;height:300px;border-radius:14px;background:#3a1d63 center/100% 100% no-repeat}' +
      '#bbphov .qr{position:absolute;left:12.5%;top:6%;width:75%;aspect-ratio:1;background:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center}' +
      '#bbphov .qr canvas{width:92%;height:92%;image-rendering:pixelated}' +
      '#bbphov .code{position:absolute;left:8%;top:71%;width:84%;height:23%;display:flex;align-items:center;justify-content:center;font:900 46px/1 "Trebuchet MS",system-ui,sans-serif;letter-spacing:.14em;color:#b6ff3c;text-shadow:0 3px 0 #0c0518;background:#150a28;border-radius:10px}' +
      '#bbphov .plate.pic{background-color:transparent}#bbphov .plate.pic .qr{background:none;border-radius:0}#bbphov .plate.pic .qr canvas{width:100%;height:100%}#bbphov .plate.pic .code{background:none;color:#fff3c4}' +
      '#bbphov .txt{flex:1;min-width:0;text-align:left}#bbphov h3{margin:0 0 8px;font-size:24px;color:#b6ff3c}#bbphov ol{margin:0 0 8px;padding-left:20px;font-size:15px;line-height:1.35}' +
      '#bbphov .addr{font:700 12px/1.3 ui-monospace,Menlo,Consolas,monospace;background:#0c0518;border-radius:8px;padding:6px 8px;word-break:break-all;color:#fff}' +
      '#bbphov .st{margin:10px 0;font-weight:700;font-size:15px;min-height:38px}#bbphov .st i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:7px;background:#ffb400;vertical-align:baseline}' +
      '#bbphov .st.ok i{background:#5dff6a}#bbphov .st.bad i{background:#ff5a5a}' +
      '#bbphov .row{display:flex;gap:10px}#bbphov .row button{all:unset;cursor:pointer;font:700 15px "Trebuchet MS",system-ui,sans-serif;padding:8px 16px;border-radius:999px;background:#b6ff3c;color:#1a0c30;box-shadow:0 3px 0 #5d8a12}#bbphov .row button.alt{background:#4a3a6a;color:#f6e7c8;box-shadow:0 3px 0 #241a3a}' +
      '#bbphov .row button[hidden]{display:none}' +
      '#bbphchip{position:fixed;left:6px;top:6px;z-index:2147482000;pointer-events:none;font:700 11px/1 system-ui,sans-serif;color:#fff;background:rgba(12,6,26,.72);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:4px 8px 4px 6px;display:none;align-items:center;gap:5px;opacity:.85}' +
      '#bbphchip i{width:8px;height:8px;border-radius:50%;background:#5dff6a}#bbphchip.wait i{background:#ffb400}#bbphchip img,#bbphone img{height:1.15em;width:auto;vertical-align:-.2em;margin-right:.3em}' +
      '.bbphlib{display:block;margin:10px auto 0;text-align:center}.bbphlib button{all:unset;cursor:pointer;font:700 14px "Trebuchet MS",system-ui,sans-serif;color:#f6e7c8;background:rgba(21,10,40,.8);border:1px solid #6a4aa0;border-radius:999px;padding:6px 14px}.bbphlib button:hover,.bbphlib button:focus-visible{border-color:#b6ff3c;color:#b6ff3c}';
    document.head.appendChild(s);
  }
  function icon(){ var a = art('phone-icon'); return a ? '<img src="' + a + '" alt="">' : '\uD83D\uDCF1 '; }
  function label(short){ btn.innerHTML = icon() + (short ? 'Phone' : 'Phone controller'); btn.setAttribute('aria-label', 'Use a phone as the controller'); }
  function makeButton(){
    css(); if(btn) return;
    var fs = document.getElementById('fs');
    if(fs){   // a game: sits to the left of the Music and Full screen buttons on the start screen
      btn = document.createElement('button'); btn.id = 'bbphone'; btn.type = 'button'; btn.className = fs.className;
      var place = function(){
        var p = fs.offsetParent; if(!p) return; var cs = getComputedStyle(fs), mus = document.getElementById('bbmus'), ref = mus && mus.offsetParent ? mus : fs;
        btn.style.cssText = 'position:absolute;margin:0;white-space:nowrap;bottom:' + cs.bottom + ';font-size:' + cs.fontSize + ';padding:' + cs.padding + ';background:' + cs.backgroundColor + ';color:' + cs.color + ';box-shadow:' + cs.boxShadow + ';z-index:' + (cs.zIndex === 'auto' ? 'auto' : cs.zIndex) + ';right:' + (p.clientWidth - ref.offsetLeft + 8) + 'px';
        var back = p.querySelector('a.back'); label(false);
        if(back && back.offsetParent === p && btn.offsetLeft < back.offsetLeft + back.offsetWidth + 6) label(true);   // tight screen: shorter words
      };
      fs.parentNode.insertBefore(btn, fs); label(false); setTimeout(place, 60); setTimeout(place, 600); window.addEventListener('resize', place); setInterval(place, 1000);
    } else {   // the library page: under the logo
      var head = document.querySelector('header.logo'); if(!head) return;
      var w = document.createElement('div'); w.className = 'bbphlib'; btn = document.createElement('button'); btn.id = 'bbphone'; btn.type = 'button'; label(false); w.appendChild(btn); head.appendChild(w);
    }
    btn.addEventListener('click', function(e){ e.stopPropagation(); open(); });
  }
  function build(){
    if(ov) return; css(); host = document.getElementById('frame') || document.body;
    ov = document.createElement('div'); ov.id = 'bbphov';
    ov.innerHTML = '<div class="card"><div class="plate"><div class="qr"><canvas width="10" height="10"></canvas></div><div class="code"></div></div>' +
      '<div class="txt"><h3>' + icon() + 'Phone controller</h3><ol><li>Point your phone camera at the square code.</li><li>Or open this address on the phone and type the 4 letters:</li></ol><div class="addr"></div>' +
      '<div class="st"><i></i><span></span></div><div class="row"><button type="button" class="x">Done</button><button type="button" class="alt d" hidden>Disconnect phone</button></div></div></div>';
    host.appendChild(ov);
    els.card = ov.querySelector('.card'); els.plate = ov.querySelector('.plate'); els.qr = ov.querySelector('.qr'); els.cv = ov.querySelector('canvas'); els.code = ov.querySelector('.code'); els.addr = ov.querySelector('.addr'); els.st = ov.querySelector('.st'); els.stt = ov.querySelector('.st span'); els.x = ov.querySelector('.x'); els.d = ov.querySelector('.d');
    var fr = art('pair-frame');
    if(fr){ els.plate.classList.add('pic'); els.plate.style.backgroundImage = 'url(' + fr + ')'; var q = FRAME.qr, c = FRAME.code; els.qr.style.cssText = 'left:' + q[0]*100 + '%;top:' + q[1]*100 + '%;width:' + q[2]*100 + '%'; els.code.style.cssText = 'left:' + c[0]*100 + '%;top:' + c[1]*100 + '%;width:' + c[2]*100 + '%;height:' + c[3]*100 + '%'; }
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown'].forEach(function(ev){ ov.addEventListener(ev, function(e){ e.stopPropagation(); }); });
    els.x.addEventListener('click', close); els.d.addEventListener('click', function(){ stop(); close(); });
    ov.addEventListener('click', function(e){ if(e.target === ov) close(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && wantOpen){ e.stopPropagation(); close(); } }, true);
    window.addEventListener('resize', fit);
  }
  function fit(){ if(!ov || !wantOpen) return; var w = ov.clientWidth, h = ov.clientHeight, k = Math.max(.3, Math.min(w/680, h/370, 1.6)); els.card.style.transform = 'scale(' + k + ')'; els.card.style.margin = (-(340 - 340*k)/2) + 'px ' + (-(640 - 640*k)/2) + 'px'; }
  function padUrl(){ return BASE + 'pad/' + (code ? '?c=' + code : ''); }
  var drawn = '';
  function qr(){
    var url = padUrl(); if(drawn === url || !code) return;
    load('vendor/qrcode.js?v=1', function(){ return !!window.qrcode; }, function(err){
      if(err || !window.qrcode) return; var q = window.qrcode(0, 'M'); q.addData(url); q.make(); var n = q.getModuleCount(), pad = 2, sz = n + pad*2, cv = els.cv; cv.width = cv.height = sz;
      var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, sz, sz); g.fillStyle = '#000'; for(var r = 0; r < n; r++) for(var c = 0; c < n; c++) if(q.isDark(r, c)) g.fillRect(c + pad, r + pad, 1, 1);
      drawn = url; cv.setAttribute('data-url', url);
    });
  }
  function paint(){
    if(chip || status !== 'off'){
      if(!chip){ css(); chip = document.createElement('div'); chip.id = 'bbphchip'; chip.setAttribute('aria-hidden', 'true'); document.body.appendChild(chip); }
      var on = status === 'connected'; chip.style.display = on || (resumed && status !== 'off') ? 'flex' : 'none'; chip.className = on ? '' : 'wait';
      chip.innerHTML = '<i></i>' + icon() + (on ? 'connected' : status === 'error' ? 'phone problem' : 'reconnecting\u2026');
    }
    if(!ov) return;
    els.code.textContent = code || '\u2026'; els.addr.textContent = (BASE + 'pad/').replace(/^https?:\/\//, '');
    els.st.className = 'st' + (status === 'connected' ? ' ok' : status === 'error' ? ' bad' : '');
    els.stt.textContent = status === 'connected' ? 'Phone connected. It works as the controller now.' : status === 'error' ? why : status === 'starting' ? 'Getting ready\u2026' : status === 'waiting' ? 'Waiting for a phone to join\u2026' : 'Not connected.';
    els.d.hidden = status === 'off'; if(wantOpen) qr();
  }
  function open(){ build(); wantOpen = true; ov.classList.add('on'); start(); paint(); fit(); if(window.__bbpad && window.__bbpad.to) window.__bbpad.to(els.x); }
  function close(){ wantOpen = false; if(ov) ov.classList.remove('on'); if(window.__bbpad && window.__bbpad.to && btn) window.__bbpad.to(btn); }

  window.__bbphone = {pad:function(){ return live() ? P : null; }, open:open, close:close, stop:stop,
    state:function(){ return {status:status, why:why, code:code, live:live(), axes:P.axes.slice(), buttons:P.buttons.map(function(b){ return b.pressed ? 1 : 0; }).join(''), url:padUrl()}; }};
  function go(){ makeButton(); if(stored()) start(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

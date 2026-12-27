/* MackPad: the controller page that runs on the phone. It talks only to the game screen (pad/host.js),
   straight from this phone to that browser. Nothing is sent anywhere else and nothing is tracked. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), LOCAL = Q.get('padlocal') === '1', PREFIX = 'mackpad-';
  var $ = function (id) { return document.getElementById(id); };
  var now = function () { return performance.now(); };
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  var opts = load('mackpad-opts', {}), DEF = { layout: 'auto', steer: 'tilt', sens: 1, flip: false, vib: true, dpad: false, lefty: false, shake: false };
  for (var k0 in DEF) if (opts[k0] === undefined) opts[k0] = DEF[k0];
  var token = load('mackpad-id', null); if (!token) { token = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); store('mackpad-id', token); }
  if (Q.get('dev')) token += '-' + Q.get('dev').replace(/\W/g, '').slice(0, 8);            // for testing several controllers in one browser
  var cfg = { game: '', layout: 'gamepad', playing: true, player: 0, color: '#3fb8ff' };
  var LAYOUTS = ['auto', 'gamepad', 'wheel', 'bass'], LNAME = { auto: 'Auto', gamepad: 'Gamepad', wheel: 'Wheel', bass: 'Bass', menu: 'Menu' };
  var BASS_BTN = { 3: [2, 0, 1], 4: [4, 2, 0, 1], 5: [4, 2, 0, 1, 5] }, BASS_COL = ['#27d3c3', '#ff3f9a', '#ffc928', '#9a4dff', '#ff8a1f'];

  /* ================================================================ connection */
  var code = '', want = false, joined = false, everJoined = false, t0 = 0, attempting = false, attemptId = 0, retryT = 0, watchT = 0;
  var conn = null, pending = null, peer = null, chan = null, chanCode = '', curId = '', lastHost = 0, seq = 0;
  function hello(again) { return { t: 'hello', v: 1, id: token, name: $('name').value.trim().slice(0, 12), again: again ? 1 : 0 }; }
  var userAgain = false;
  function loadScript(file, cb) { var s = document.createElement('script'); s.src = file + '?v=1'; s.onload = function () { cb(true); }; s.onerror = function () { cb(false); }; document.head.appendChild(s); }

  function attempt() {
    clearTimeout(retryT);
    if (!want || conn || attempting) return;
    attempting = true; var my = ++attemptId;
    clearTimeout(watchT); watchT = setTimeout(function () { if (attempting && attemptId === my) fail('timeout'); }, 8000);
    if (LOCAL) localAttempt(my); else if (navigator.onLine === false) fail('offline'); else if (window.Peer) peerAttempt(my); else loadScript('peerjs.min.js', function (ok) { if (attemptId !== my) return; if (ok && window.Peer) peerAttempt(my); else fail('net'); });
  }
  function fail(why) {
    if (!attempting) return; attempting = false; clearTimeout(watchT); attemptId++;
    if (pending) { var p = pending; pending = null; p.close(); }
    if (!want) return;
    var waited = Date.now() - t0;
    if (why === 'browser') { stop('This browser cannot connect as a controller. Try Chrome or Safari.'); return; }
    if (!everJoined && waited > 11000) { stop(why === 'nohost' || why === 'timeout' || why === 'closed' ? 'No game found with the code ' + code + '. Check the code on the game screen.' : why === 'offline' ? 'This phone is offline. The controller needs the internet.' : 'Could not reach the connection service. Check the internet on this phone and try again.'); return; }
    if (everJoined) lostText(waited > 150000 ? 'Still looking for the game with code ' + code + '. Is it still open?' : 'Keep this page open. It joins again by itself.');
    else jmsg(why === 'net' || why === 'offline' ? 'Still trying to connect...' : 'Looking for the game ' + code + '...');
    retryT = setTimeout(attempt, everJoined && waited > 150000 ? 5000 : 1300);
  }
  function stop(msg) {                                           // back to the join screen
    want = false; joined = false; attempting = false; attemptId++; clearTimeout(retryT); clearTimeout(watchT);
    dropConn(); releaseAll(); $('pad').hidden = true; $('lost').hidden = true; $('sheet').hidden = true; $('join').hidden = false; $('go').disabled = false; jmsg(msg || '', !!msg);
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
  }
  function dropConn() { var c = conn, p = pending; conn = pending = null; if (c) c.close(); if (p) p.close(); }
  function onGone(c) {
    if (c === conn) { conn = null; joined = false; if (!want) return; t0 = Date.now(); $('dot').classList.add('bad'); releaseAll(); lostText('Keep this page open. It joins again by itself.'); lostTimer = setTimeout(function () { if (want && !joined) $('lost').hidden = false; }, 900); retryT = setTimeout(attempt, 400); }
    else if (c === pending) { pending = null; fail('closed'); }
  }
  var lostTimer = 0;
  function onData(c, m) {
    if (!m || typeof m !== 'object' || (c !== conn && c !== pending)) return;
    lastHost = now();
    if (m.t === 'welcome') {
      if (c !== pending) return; pending = null; conn = c; attempting = false; clearTimeout(watchT); joined = true; everJoined = true; userAgain = false; seq = 0;
      clearTimeout(lostTimer); $('lost').hidden = true; $('dot').classList.remove('bad'); cfg.player = m.player | 0; showPad(); push(true);
    }
    else if (m.t === 'cfg') applyCfg(m);
    else if (m.t === 'fb') feedback(m.d || {});
    else if (m.t === 'kick') { stop(m.off ? 'Phone controllers were turned off on the game screen.' : 'This controller was removed on the game screen. Tap Connect to join again.'); userAgain = true; }
    else if (m.t === 'full') stop('That game already has all its controllers.');
  }
  setInterval(function () { if (joined && conn && now() - lastHost > 7000) { var c = conn; c.close(); onGone(c); } }, 1000);

  function peerAttempt(my) {
    var p = peer;
    if (!p || p.destroyed) {
      try { p = peer = new window.Peer({ debug: 0 }); } catch (e) { fail('browser'); return; }
      p.on('error', function (e) {
        if (peer !== p) return; var t = e && e.type;
        if (t === 'peer-unavailable') fail('nohost'); else if (t === 'browser-incompatible') fail('browser');
        else { peer = null; try { p.destroy(); } catch (er) { } fail('net'); }
      });
    }
    var dial = function () {
      if (peer !== p || attemptId !== my) return;
      var dc; try { dc = p.connect(PREFIX + code, { reliable: false, serialization: 'json' }); } catch (e) { fail('net'); return; }
      var c = { send: function (m) { try { if (dc.open) dc.send(m); } catch (e) { } }, close: function () { try { dc.close(); } catch (e) { } } };
      pending = c;
      dc.on('open', function () { if (pending !== c) { c.close(); return; } c.send(hello(userAgain)); [600, 1500, 3000].forEach(function (ms) { setTimeout(function () { if (pending === c) c.send(hello(userAgain)); }, ms); }); });
      dc.on('data', function (d) { onData(c, d); });
      var gone = function () { onGone(c); }; dc.on('close', gone); dc.on('error', gone);
    };
    if (p.open && !p.disconnected) dial();
    else if (p.disconnected && p.id && !p.destroyed) { p.once('open', dial); try { p.reconnect(); } catch (e) { peer = null; try { p.destroy(); } catch (er) { } fail('net'); } }
    else p.once('open', dial);
  }
  function localAttempt(my) {
    if (!window.BroadcastChannel) { fail('browser'); return; }
    if (!chan || chanCode !== code) {
      if (chan) chan.close(); chan = new BroadcastChannel(PREFIX + code); chanCode = code;
      chan.onmessage = function (ev) {
        var m = ev.data; if (!m || m.from !== 'host') return;
        if (m.to === '*') { if (m.up) { if (want && !conn && !attempting) attempt(); } else if (m.bye && conn) { var c0 = conn; onGone(c0); } return; }
        if (m.to !== curId || !cur) return;
        if (m.open) cur.send(hello(userAgain)); else if (m.bye) onGone(cur); else onData(cur, m.d);
      };
    }
    var id = curId = 'p' + Math.random().toString(36).slice(2, 9), ch = chan;
    var c = { send: function (d) { try { ch.postMessage({ to: 'host', from: id, d: d }); } catch (e) { } }, close: function () { try { ch.postMessage({ to: 'host', from: id, bye: 1 }); } catch (e) { } if (cur === c) cur = null; } };
    cur = pending = c;
    ch.postMessage({ to: 'host', from: id, hello: 1 });
    setTimeout(function () { if (attemptId === my && attempting) fail('nohost'); }, 900);
  }
  var cur = null;

  /* ================================================================ input state -> host */
  var counts = [], axes = [0, 0, 0, 0], lastKey = '', lastSent = 0, i0;
  for (i0 = 0; i0 < 17; i0++) counts.push(0);
  function mask() { var m = 0; for (var i = 0; i < 17; i++) if (counts[i] > 0) m |= 1 << i; return m; }
  var leaving = false;
  function push(force) {
    if (!conn || leaving) return;
    var a = [Math.round(axes[0] * 100) / 100, Math.round(axes[1] * 100) / 100, Math.round(axes[2] * 100) / 100, Math.round(axes[3] * 100) / 100], b = mask(), key = b + '|' + a.join(',');
    if (!force && key === lastKey && now() - lastSent < 400) return;
    lastKey = key; lastSent = now(); conn.send({ t: 'i', q: ++seq, b: b, a: a });
  }
  function sendEv(n, d) { if (conn) conn.send({ t: 'ev', n: n, d: d }); }
  function press(bits, quiet) { for (var i = 0; i < bits.length; i++) counts[bits[i]]++; push(true); if (!quiet) vib(12); }
  function release(bits) { for (var i = 0; i < bits.length; i++) counts[bits[i]] = Math.max(0, counts[bits[i]] - 1); push(true); }
  function tap(bits, ms) { press(bits); setTimeout(function () { release(bits); }, ms || 110); }
  function releaseAll() { for (var i = 0; i < 17; i++) counts[i] = 0; axes[0] = axes[1] = axes[2] = axes[3] = 0; for (var id in ptrs) endPtr(ptrs[id], true); ptrs = {}; held = {}; push(true); Array.prototype.forEach.call(document.querySelectorAll('#stage .on'), function (e) { e.classList.remove('on'); }); }
  setInterval(function () { if (view === 'wheel' && steerMode() === 'tilt') axes[0] = tilt.val; push(false); }, 33);
  function vib(p, fromHost) { if (!opts.vib || !navigator.vibrate) return; try { navigator.vibrate(p); } catch (e) { } }

  /* ================================================================ tilt steering */
  var D2R = Math.PI / 180, SENS = [40, 28, 19];
  var tilt = { have: false, raw: 0, zero: 0, val: 0, on: false, none: false, granted: false, ang: null };
  var DOE = window.DeviceOrientationEvent, needAsk = !!(DOE && typeof DOE.requestPermission === 'function');
  function screenAngle() { if (Q.get('angle') != null) return +Q.get('angle'); var a = (screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (typeof window.orientation === 'number' ? window.orientation : 0); return ((a % 360) + 360) % 360; }
  function onOri(e) {
    if (e.beta == null || e.gamma == null) return;
    var b = e.beta * D2R, g = e.gamma * D2R, ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b), ang = screenAngle(), a;   // which way is up, seen from the phone
    a = ang === 90 ? Math.asin(clamp(uy, -1, 1)) : ang === 270 ? -Math.asin(clamp(uy, -1, 1)) : ang === 180 ? Math.asin(clamp(ux, -1, 1)) : -Math.asin(clamp(ux, -1, 1));
    if (tilt.ang !== ang) { tilt.ang = ang; tilt.zero = 0; }
    if (!tilt.have) { tilt.have = true; if (tilt.none) { tilt.none = false; if (view === 'wheel') buildView(); } }
    tilt.raw = a / D2R;
    var v = (tilt.raw - tilt.zero) / SENS[opts.sens] * (opts.flip ? -1 : 1); v = Math.abs(v) < 0.05 ? 0 : (v - 0.05 * (v > 0 ? 1 : -1)) / 0.95;
    tilt.val = clamp(v, -1, 1);
    if (wheelEl) wheelEl.style.transform = 'rotate(' + (tilt.val * 70).toFixed(1) + 'deg)';
  }
  function tiltStart() {
    if (tilt.on || !DOE) { if (!DOE) tilt.none = true; return; }
    if (needAsk && !tilt.granted) return;
    tilt.on = true; window.addEventListener('deviceorientation', onOri);
    setTimeout(function () { if (!tilt.have) { tilt.none = true; if (view === 'wheel') buildView(); } }, 1600);
  }
  function tiltAsk() {
    try { DOE.requestPermission().then(function (r) { if (r === 'granted') { tilt.granted = true; tiltStart(); } else { tilt.none = true; tilt.denied = true; } buildView(); }).catch(function () { tilt.none = true; tilt.denied = true; buildView(); }); } catch (e) { tilt.none = true; buildView(); }
  }
  function steerMode() { return opts.steer === 'tilt' && !tilt.none ? 'tilt' : 'stick'; }
  var shakeOn = false, shakeT = 0;
  function shakeStart() {
    if (shakeOn || !window.DeviceMotionEvent) return; shakeOn = true;
    window.addEventListener('devicemotion', function (e) {
      if (!opts.shake || view !== 'bass') return; var a = e.acceleration; if (!a || a.x == null) return;
      if (Math.hypot(a.x, a.y, a.z) > 17 && now() - shakeT > 900) { shakeT = now(); star(); }
    });
  }
  function star() { var b = (cfg.bass && cfg.bass.star != null) ? [cfg.bass.star] : [3]; tap(b, 140); sendEv('star', {}); var s = document.querySelector('.star'); if (s) { s.classList.add('on'); setTimeout(function () { s.classList.remove('on'); }, 160); } }

  /* ================================================================ views */
  var stage = $('stage'), view = '', manualMenu = false, wheelEl = null, bass = null;
  function baseLayout() { var l = opts.layout === 'auto' ? cfg.layout : opts.layout; return LNAME[l] && l !== 'auto' && l !== 'menu' ? l : 'gamepad'; }
  function wantView() { var b = baseLayout(); return b !== 'gamepad' && (!cfg.playing || manualMenu) ? 'menu' : b; }
  function key(cls, label, bits, parent, small, sticky) { var b = el('button', 'c key ' + cls, null, parent); b.type = 'button'; el('span', '', label, b); if (small) el('small', '', small, b); b.dataset.c = 'b'; b.dataset.b = bits.join(','); if (sticky) b.dataset.sticky = '1'; b.setAttribute('aria-label', label + (small ? ' (' + small + ')' : '')); return b; }
  /* a tap that still works while another thumb is holding a button (a second finger makes no "click") */
  function onTap(b, fn) { var last = 0, go = function (e) { if (e.type === 'touchend') e.preventDefault(); var t = Date.now(); if (t - last < 350) return; last = t; fn(e); }; b.addEventListener('touchend', go); b.addEventListener('click', go); }
  function uiBtn(cls, label, parent, fn) { var b = el('button', 'c key pill ' + cls, label, parent); b.type = 'button'; onTap(b, fn); return b; }
  function stickEl(cls, axis, parent, cap) { var s = el('div', 'c base ' + cls, null, parent); s.dataset.c = 'stick'; s.dataset.a = axis; el('div', 'knob', null, s); if (cap) el('div', 'cap', cap, s); s.setAttribute('role', 'img'); s.setAttribute('aria-label', cap || 'Thumb stick'); return s; }
  function dpadEl(cls, parent) { var d = el('div', 'c dpad ' + cls, null, parent); d.dataset.c = 'dpad'; ['du', 'dd', 'dl', 'dr', 'dc'].forEach(function (n) { el('i', n, null, d); }); d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'Direction pad'); return d; }

  function buildView() {
    releaseAll(); view = wantView(); stage.textContent = ''; wheelEl = null; bass = null;
    var base = baseLayout();
    $('lay').textContent = 'Layout: ' + LNAME[base]; $('lay').setAttribute('aria-label', 'Change the controller layout. Now: ' + LNAME[base] + (opts.layout === 'auto' ? ', picked by the game' : ''));
    if (view === 'wheel') buildWheel(); else if (view === 'bass') buildBass(); else buildPad(view === 'menu', base);
  }
  function buildPad(menu, base) {
    var P = (!menu && cfg.pad) || {}, L = menu ? { 0: 'OK', 1: 'Back' } : (P.labels || {}), two = !menu && P.sticks === 2;
    var v = el('div', 'v-pad' + (two ? ' two' : ''), null, stage); v.style.cssText = 'position:absolute;inset:0';
    if (P.shoulders !== false) { key('sh l', 'L', [4], v, L[4]); key('sh r', 'R', [5], v, L[5]); }
    var mid = el('div', 'mid', null, v);
    key('pill', 'Select', [8], mid, L[8]); key('pill', 'Start', [9], mid, L[9] || (menu ? '' : 'Pause'));
    if (menu) uiBtn('ex', 'Back to ' + LNAME[base].toLowerCase(), mid, function () { manualMenu = false; if (!cfg.playing) { cfg.playing = true; forced = true; } buildView(); });
    else uiBtn('ex', opts.dpad ? 'Use stick' : 'Use D-pad', mid, function () { opts.dpad = !opts.dpad; store('mackpad-opts', opts); buildView(); });
    (P.extra || []).forEach(function (x) { key('ex', x.label || 'B' + x.b, [x.b], mid, x.note); });
    if (menu || opts.dpad) dpadEl('ls', v); else stickEl('ls', 0, v, L.ls);
    if (two) stickEl('rs', 2, v, L.rs || 'Look');
    var f = el('div', 'face', null, v);
    key('round y', 'Y', [3], f, L[3]); key('round x', 'X', [2], f, L[2]); key('round b', 'B', [1], f, L[1]); key('round a', 'A', [0], f, L[0]);
  }
  var forced = false;
  function buildWheel() {
    var W = cfg.wheel || {}, gas = W.gas || [7], brake = W.brake || [6], list = W.buttons || [{ b: 5, label: 'Drift', side: 'l' }, { b: 2, label: 'Item', side: 'r' }, { b: 12, label: 'Horn', side: 'r' }];
    if (opts.steer === 'tilt') tiltStart();
    var mode = steerMode(), ask = opts.steer === 'tilt' && needAsk && !tilt.granted && !tilt.none;
    var v = el('div', 'v-wheel' + (mode === 'stick' && !ask ? ' stick' : ''), null, stage); v.style.cssText = 'position:absolute;inset:0';
    var top = el('div', 'top', null, v);
    key('pill', 'Start', [9], top, W.startLabel || 'Pause'); uiBtn('', 'Menu', top, function () { manualMenu = true; buildView(); });
    key('brake', W.brakeLabel || 'Brake', brake, v, null, true); key('gas', W.gasLabel || 'Gas', gas, v, null, true);
    if (mode === 'tilt' || ask) {
      var cl = el('div', 'col l', null, v), cr = el('div', 'col r', null, v), cc = el('div', 'rowc', null, v);
      list.forEach(function (x) { key('ex', x.label, [x.b], x.side === 'l' ? cl : x.side === 'c' ? cc : cr, x.note); });
      if (ask) { var a = el('button', 'c key ask', null, v); a.type = 'button'; el('span', '', 'Tap to turn on tilt steering', a); el('small', '', 'Your phone will ask if this page may use motion', a); onTap(a, tiltAsk); }
      else {
        wheelEl = el('div', 'wheel', null, v); el('b', '', null, wheelEl);
        uiBtn('level', 'Hold level, then tap here', v, function () { tilt.zero = tilt.raw; tilt.val = 0; if (wheelEl) wheelEl.style.transform = ''; vib(30); });
      }
    } else {
      stickEl('ls', 0, v, 'Steer');
      var blk = el('div', 'blk', null, v); list.forEach(function (x) { key('ex', x.label, [x.b], blk, x.note); });
      if (opts.steer === 'tilt' && tilt.none) { var n = el('div', 'note', tilt.denied ? 'Tilt was not allowed, so steer with the stick.' : 'No tilt sensor found, so steer with the stick.', v); n.style.cssText = 'left:0;right:0;bottom:calc(var(--u)*.6)'; }
    }
  }
  function buildBass() {
    var B = cfg.bass || {}, n = clamp(B.lanes | 0 || 4, 3, 5), btns = B.buttons || BASS_BTN[n], cols = B.colors || BASS_COL, names = B.names || [];
    var v = el('div', 'v-bass' + (opts.lefty ? ' lefty' : ''), null, stage); v.style.cssText = 'position:absolute;inset:0';
    var s = el('div', 'strings', null, v); s.dataset.c = 'strings'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Bass strings: swipe across or tap to pluck');
    [0.25, 0.5, 0.75].forEach(function (f) { el('div', 'fret', null, s).style.top = (f * 100) + '%'; });
    var zones = [], i; for (i = 0; i < n; i++) { var z = el('div', 'lz', null, s); z.style.left = (i * 100 / n) + '%'; z.style.width = (100 / n) + '%'; z.style.setProperty('--c', cols[i]); zones.push(z); }
    var cv = el('canvas', '', null, s);
    var lanes = el('div', 'lanes', null, v), lb = [];
    for (i = 0; i < n; i++) { var b = key('lane', names[i] || String(i + 1), [], lanes); b.dataset.c = 'lane'; b.dataset.lane = i; b.style.setProperty('--c', cols[i]); b.setAttribute('aria-label', 'Lane ' + (i + 1) + ' button'); lb.push(b); }
    var side = el('div', 'side', null, v);
    var st = el('button', 'c star', null, side); st.type = 'button'; st.dataset.c = 'star'; el('div', 'fill', null, st); el('span', '', 'Star Power', st);
    key('pill', 'Start', [9], side, 'Pause'); uiBtn('', 'Menu', side, function () { manualMenu = true; buildView(); });
    bass = { n: n, btns: btns, cols: cols, el: s, cv: cv, zones: zones, lb: lb, amp: [], ph: [], hold: [], starEl: st, raf: 0 };
    for (i = 0; i < n; i++) { bass.amp.push(0); bass.ph.push(0); bass.hold.push(0); }
    setStar(starLevel); drawStrings(); if (opts.shake) shakeStart();
  }
  /* --- strings: pluck, hold, let go --- */
  function laneBits(l) { var b = bass.btns[l]; return b == null ? [] : (b instanceof Array ? b : [b]); }
  function pluck(l, how, vel) {
    if (!bass || l < 0 || l >= bass.n) return;
    bass.hold[l]++; bass.amp[l] = 1; press(laneBits(l), true); vib(how === 'button' ? 12 : 18);
    sendEv('string', { type: 'pluck', lane: l, how: how, v: Math.round(clamp(vel || 1, 0, 1) * 100) / 100 });
    bass.zones[l].classList.add('on'); if (!bass.raf) drawStrings();
  }
  function letGo(l) {
    if (!bass || l < 0 || l >= bass.n) return;
    bass.hold[l] = Math.max(0, bass.hold[l] - 1); release(laneBits(l));
    if (!bass.hold[l]) { bass.zones[l].classList.remove('on'); sendEv('string', { type: 'release', lane: l }); }
  }
  function drawStrings() {
    var B = bass; if (!B) return; B.raf = 0;
    var r = B.el.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr)), g, i, live = false;
    if (B.cv.width !== w || B.cv.height !== h) { B.cv.width = w; B.cv.height = h; }
    g = B.cv.getContext('2d'); g.clearRect(0, 0, w, h); g.lineCap = 'round';
    for (i = 0; i < B.n; i++) {
      var cx = (i + 0.5) * w / B.n, a = B.amp[i], wid = w / B.n, thick = Math.max(2, (0.075 - i * 0.012) * wid);
      if (B.hold[i]) a = Math.max(a, 0.45); B.ph[i] += 0.9 + i * 0.12;
      var dx = a * wid * 0.22 * Math.sin(B.ph[i]);
      if (a > 0.02) { g.strokeStyle = B.cols[i]; g.globalAlpha = 0.35; g.lineWidth = thick * 2.6; g.beginPath(); g.moveTo(cx, 0); g.quadraticCurveTo(cx + dx * 2, h / 2, cx, h); g.stroke(); g.beginPath(); g.moveTo(cx, 0); g.quadraticCurveTo(cx - dx * 2, h / 2, cx, h); g.stroke(); g.globalAlpha = 1; }
      g.strokeStyle = '#0006'; g.lineWidth = thick + 3 * dpr; g.beginPath(); g.moveTo(cx + 2 * dpr, 0); g.quadraticCurveTo(cx + dx * 2 + 2 * dpr, h / 2, cx + 2 * dpr, h); g.stroke();
      g.strokeStyle = a > 0.02 ? '#fff' : '#d9dbe6'; g.lineWidth = thick; g.beginPath(); g.moveTo(cx, 0); g.quadraticCurveTo(cx + dx * 2, h / 2, cx, h); g.stroke();
      g.strokeStyle = B.cols[i]; g.lineWidth = Math.max(1, thick * 0.4); g.beginPath(); g.moveTo(cx, 0); g.quadraticCurveTo(cx + dx * 2, h / 2, cx, h); g.stroke();
      if (!B.hold[i]) B.amp[i] *= 0.9; if (B.amp[i] > 0.02 || B.hold[i]) live = true; else B.amp[i] = 0;
    }
    if (live) B.raf = requestAnimationFrame(drawStrings);
  }
  window.addEventListener('resize', function () { if (bass && !bass.raf) drawStrings(); });
  var starLevel = 0;
  function setStar(v) { starLevel = clamp(+v || 0, 0, 1); if (!bass) return; bass.starEl.querySelector('.fill').style.height = (starLevel * 100) + '%'; bass.starEl.classList.toggle('ready', starLevel >= 0.5); }
  function laneFx(l, cls) { if (!bass || !bass.zones[l]) return; var z = bass.zones[l]; z.classList.add(cls); bass.amp[l] = Math.max(bass.amp[l], cls === 'hit' ? 0.8 : 0.2); if (!bass.raf) drawStrings(); setTimeout(function () { z.classList.remove(cls); }, 130); }

  /* ================================================================ touch engine */
  var ptrs = {}, held = {};
  function ctrlAt(x, y) { var e = document.elementFromPoint(x, y); return e && e.closest ? e.closest('[data-c]') : null; }
  function bitsOf(e) { return e.dataset.b ? e.dataset.b.split(',').map(Number) : []; }
  function laneAt(x, p) {
    var r = bass.el.getBoundingClientRect(), f = (x - r.left) / r.width * bass.n, l = clamp(Math.floor(f), 0, bass.n - 1);
    if (p && p.lane != null && l !== p.lane && Math.abs(f - (p.lane + 0.5)) < 0.62) return p.lane;        // a little stickiness so a held finger does not flicker
    return l;
  }
  function begin(p, e, x, y) {
    p.c = e; var t = e ? e.dataset.c : '';
    if (t === 'b') { p.bits = bitsOf(e); press(p.bits); e.classList.add('on'); }
    else if (t === 'lane') { p.lane = +e.dataset.lane; pluck(p.lane, 'button'); e.classList.add('on'); }
    else if (t === 'star') { star(); }
    else if (t === 'strings') { p.lane = laneAt(x, null); p.x = x; p.t = now(); pluck(p.lane, 'string', 1); }
    else if (t === 'stick' || t === 'dpad') { e.classList.add('on'); moveStick(p, x, y); }
  }
  function end(p) {
    var e = p.c, t = e ? e.dataset.c : ''; p.c = null;
    if (t === 'b') { release(p.bits); e.classList.remove('on'); }
    else if (t === 'lane') { letGo(p.lane); e.classList.remove('on'); }
    else if (t === 'strings') { letGo(p.lane); }
    else if (t === 'stick') { var a = +e.dataset.a; axes[a] = axes[a + 1] = 0; e.classList.remove('on'); e.firstChild.style.transform = ''; push(true); }
    else if (t === 'dpad') { setDpad(p, e, 0, 0); e.classList.remove('on'); }
  }
  function endPtr(p, quiet) { if (p && p.c) { if (quiet) p.c = null; else end(p); } }
  function moveStick(p, x, y) {
    var e = p.c, r = e.getBoundingClientRect(), R = r.width / 2, dx = (x - r.left - R) / (R * 0.62), dy = (y - r.top - R) / (R * 0.62), m = Math.hypot(dx, dy);
    if (e.dataset.c === 'dpad') { setDpad(p, e, m < 0.3 ? 0 : dx / m, m < 0.3 ? 0 : dy / m); return; }
    if (m > 1) { dx /= m; dy /= m; m = 1; }
    e.firstChild.style.transform = 'translate(' + (dx * R * 0.5).toFixed(1) + 'px,' + (dy * R * 0.5).toFixed(1) + 'px)';
    var dz = 0.14, k = m < dz ? 0 : (m - dz) / (1 - dz) / (m || 1), a = +e.dataset.a; axes[a] = dx * k; axes[a + 1] = dy * k;
  }
  function setDpad(p, e, dx, dy) {
    var want = [dy < -0.38, dy > 0.38, dx < -0.38, dx > 0.38], cur = p.dp || [false, false, false, false], names = ['du', 'dd', 'dl', 'dr'], ch = false;
    for (var i = 0; i < 4; i++) if (want[i] !== cur[i]) { ch = true; if (want[i]) counts[12 + i]++; else counts[12 + i] = Math.max(0, counts[12 + i] - 1); e.querySelector('.' + names[i]).classList.toggle('on', want[i]); }
    p.dp = want; if (ch) { push(true); if (want[0] || want[1] || want[2] || want[3]) vib(8); }
  }
  stage.addEventListener('pointerdown', function (ev) {
    var e = ctrlAt(ev.clientX, ev.clientY); if (!e) return;
    ev.preventDefault(); if (ptrs[ev.pointerId]) end(ptrs[ev.pointerId]);
    var p = ptrs[ev.pointerId] = {}; begin(p, e, ev.clientX, ev.clientY);
    try { stage.setPointerCapture(ev.pointerId); } catch (er) { }
  });
  stage.addEventListener('pointermove', function (ev) {
    var p = ptrs[ev.pointerId]; if (!p) return; var t = p.c ? p.c.dataset.c : '';
    if (t === 'stick' || t === 'dpad') { moveStick(p, ev.clientX, ev.clientY); return; }
    if (t === 'strings') {
      var r = bass.el.getBoundingClientRect(); if (ev.clientY < r.top - 30 || ev.clientY > r.bottom + 30) return;
      var l = laneAt(ev.clientX, p); if (l !== p.lane) { var dt = Math.max(1, now() - p.t), sp = Math.abs(ev.clientX - p.x) / dt; letGo(p.lane); p.lane = l; p.x = ev.clientX; p.t = now(); pluck(l, 'string', 0.4 + sp * 0.5); }
      return;
    }
    if (p.c && p.c.dataset.sticky) return;                       // gas and brake stay down until the thumb lifts
    var e = ctrlAt(ev.clientX, ev.clientY);
    if (e === p.c) return;
    if (e && (e.dataset.c === 'stick' || e.dataset.c === 'dpad' || e.dataset.c === 'strings' || e.dataset.c === 'star')) e = null;
    if (p.c) end(p);
    if (e) begin(p, e, ev.clientX, ev.clientY);
  });
  function pup(ev) { var p = ptrs[ev.pointerId]; if (!p) return; if (p.c) end(p); delete ptrs[ev.pointerId]; }
  stage.addEventListener('pointerup', pup); stage.addEventListener('pointercancel', pup);
  ['contextmenu', 'gesturestart', 'dblclick', 'selectstart'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }); });
  document.addEventListener('touchmove', function (e) { if (!(e.target.closest && e.target.closest('.scard,.lcard,#join'))) e.preventDefault(); }, { passive: false });

  /* ================================================================ messages from the game */
  function applyCfg(m) {
    var before = wantView() + '|' + JSON.stringify([cfg.pad, cfg.wheel, cfg.bass]);
    if (forced && m.playing === false) m.playing = true; else forced = false;
    if (m.playing !== cfg.playing) manualMenu = false;
    cfg = m; if (!cfg.layout) cfg.layout = 'gamepad';
    document.documentElement.style.setProperty('--pc', /^#[0-9a-f]{3,8}$/i.test(m.color || '') ? m.color : '#3fb8ff');
    $('pnum').textContent = 'P' + (m.player || '?'); gameText();
    if (before !== wantView() + '|' + JSON.stringify([cfg.pad, cfg.wheel, cfg.bass]) || !view) buildView();
  }
  var fbText = '', fbT = 0;
  function gameText() { $('gname').textContent = fbText || cfg.game || ''; }
  function feedback(d) {
    if (d.rumble != null) vib(d.rumble instanceof Array ? d.rumble.slice(0, 8).map(function (x) { return clamp(+x || 0, 0, 1000); }) : clamp(+d.rumble || 0, 0, 1000), true);
    if (d.hit != null) laneFx(d.hit | 0, 'hit');
    if (d.miss != null) { laneFx(d.miss | 0, 'miss'); vib([25, 40, 25], true); }
    if (d.star != null) setStar(d.star);
    if (d.text != null) { fbText = String(d.text).slice(0, 60); clearTimeout(fbT); if (d.hold !== true) fbT = setTimeout(function () { fbText = ''; gameText(); }, 6000); gameText(); }
    if (d.flash) { var f = $('flash'), c = d.flash === 'hit' ? '#5fd38a' : d.flash === 'miss' ? '#ff3b3b' : /^#[0-9a-f]{3,8}$/i.test(d.flash) ? d.flash : '#fff'; f.style.setProperty('--fc', c); f.classList.add('on'); setTimeout(function () { f.classList.remove('on'); }, 90); }
  }

  /* ================================================================ screens */
  function jmsg(t, bad) { var m = $('jmsg'); m.textContent = t; m.classList.toggle('bad', !!bad); }
  function lostText(t) { $('lostP').textContent = t; }
  var lock = null;
  function wake() { try { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () { }); } catch (e) { } }
  function showPad() { $('join').hidden = true; $('pad').hidden = false; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); wake(); if (!view) buildView(); }
  function join(ev) {
    if (ev) ev.preventDefault();
    var c = $('code').value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); $('code').value = c;
    if (c.length !== 4) { jmsg('Type the 4 letters shown on the game screen.', true); $('code').focus(); return; }
    code = c; store('mackpad-name', $('name').value.trim().slice(0, 12)); store('mackpad-code', { c: c, t: Date.now() });
    want = true; everJoined = false; t0 = Date.now(); view = ''; $('go').disabled = true; jmsg('Connecting to ' + c + '...');
    try { var d = document.documentElement; if (!Q.has('nofs') && matchMedia('(pointer:coarse)').matches && d.requestFullscreen && !document.fullscreenElement) { var fp = d.requestFullscreen({ navigationUI: 'hide' }); if (fp && fp.catch) fp.catch(function () { }); } } catch (e) { }
    wake(); attempt();
  }
  $('jform').addEventListener('submit', join);
  $('code').addEventListener('input', function () { var v = this.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); if (v !== this.value) this.value = v; if (v.length === 4 && !$('name').value) $('name').focus(); });
  $('lostRetry').addEventListener('click', function () { t0 = Date.now(); attempt(); });
  $('lostLeave').addEventListener('click', function () { stop(''); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { wake(); if (want && !conn) attempt(); } else releaseAll(); });
  window.addEventListener('online', function () { if (want && !conn) attempt(); });
  window.addEventListener('pagehide', function () { releaseAll(); if (conn) conn.send({ t: 'away' }); leaving = true; });
  window.addEventListener('pageshow', function () { if (leaving) { leaving = false; push(true); } });   // tell the game at once; the player number is kept
  window.addEventListener('orientationchange', function () { setTimeout(function () { if (bass && !bass.raf) drawStrings(); }, 300); });

  onTap($('lay'), function () { opts.layout = LAYOUTS[(LAYOUTS.indexOf(opts.layout) + 1) % LAYOUTS.length]; store('mackpad-opts', opts); manualMenu = false; buildView(); });
  /* --- settings --- */
  function seg(parent, labels, cur, fn) { var s = el('div', 'seg', null, parent); labels.forEach(function (l, i) { var b = el('button', '', l, s); b.type = 'button'; b.setAttribute('aria-pressed', i === cur ? 'true' : 'false'); b.addEventListener('click', function () { Array.prototype.forEach.call(s.children, function (c, j) { c.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); fn(i); }); }); return s; }
  function row(body, title, sub) { var r = el('div', 'srow', null, body), l = el('div', 'sl', title, r); if (sub) el('small', '', sub, l); return r; }
  function setOpt(k, v) { opts[k] = v; store('mackpad-opts', opts); if (k === 'steer' && v === 'tilt') { tilt.none = false; tilt.denied = false; } buildView(); }
  function openSheet() {
    releaseAll(); var b = $('sbody'); b.textContent = '';
    seg(row(b, 'Layout', 'Auto lets the game pick'), ['Auto', 'Gamepad', 'Wheel', 'Bass'], LAYOUTS.indexOf(opts.layout), function (i) { manualMenu = false; setOpt('layout', LAYOUTS[i]); });
    seg(row(b, 'Left thumb', 'Gamepad layout'), ['Stick', 'D-pad'], opts.dpad ? 1 : 0, function (i) { setOpt('dpad', !!i); });
    seg(row(b, 'Steering', 'Wheel layout'), ['Tilt the phone', 'Thumb stick'], opts.steer === 'tilt' ? 0 : 1, function (i) { setOpt('steer', i ? 'stick' : 'tilt'); });
    seg(row(b, 'Tilt strength', 'How far you have to tilt'), ['Gentle', 'Medium', 'Twitchy'], opts.sens, function (i) { setOpt('sens', i); });
    seg(row(b, 'Tilt direction', 'Flip it if the kart turns the wrong way'), ['Normal', 'Flipped'], opts.flip ? 1 : 0, function (i) { setOpt('flip', !!i); });
    seg(row(b, 'Left-handed bass', 'Puts Star Power on the other side'), ['Off', 'On'], opts.lefty ? 1 : 0, function (i) { setOpt('lefty', !!i); });
    seg(row(b, 'Shake for Star Power', 'Bass layout'), ['Off', 'On'], opts.shake ? 1 : 0, function (i) {
      if (i && window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') { try { DeviceMotionEvent.requestPermission().then(function (r) { if (r === 'granted') shakeStart(); }).catch(function () { }); } catch (e) { } }
      setOpt('shake', !!i); if (i) shakeStart();
    });
    seg(row(b, 'Buzz when you press', 'Not every phone can buzz'), ['Off', 'On'], opts.vib ? 1 : 0, function (i) { setOpt('vib', !!i); if (i) vib(30); });
    var r = row(b, 'Your name'), inp = el('input', '', null, r); inp.type = 'text'; inp.maxLength = 12; inp.value = $('name').value; inp.setAttribute('aria-label', 'Your name'); inp.autocomplete = 'off';
    inp.addEventListener('change', function () { $('name').value = inp.value.trim().slice(0, 12); store('mackpad-name', $('name').value); if (conn) conn.send({ t: 'name', name: $('name').value }); });
    var r2 = row(b, 'Game code ' + code, 'Leaving frees your player number'), lv = el('button', 'sbtn warn', 'Leave the game', r2); lv.type = 'button';
    lv.addEventListener('click', function () { if (conn) conn.send({ t: 'bye' }); setTimeout(function () { stop(''); }, 60); });
    $('sheet').hidden = false;
  }
  onTap($('gear'), openSheet);
  $('sheetX').addEventListener('click', function () { $('sheet').hidden = true; });

  /* --- start --- */
  $('name').value = load('mackpad-name', '') || '';
  var qc = (Q.get('c') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), lastC = load('mackpad-code', null);
  if (qc) { $('code').value = qc; jmsg('Tap Connect to join the game ' + qc + '.'); }
  else if (lastC && lastC.c && Date.now() - lastC.t < 6 * 3600e3) $('code').value = lastC.c;
  if (Q.get('n')) $('name').value = Q.get('n').slice(0, 12);
  window.MackPadPhone = { state: function () { return { joined: joined, view: view, player: cfg.player, code: code, mask: mask(), axes: axes.slice(), tilt: tilt.val, game: cfg.game, base: baseLayout() }; } };
})();

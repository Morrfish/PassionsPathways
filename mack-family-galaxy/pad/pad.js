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

  var opts = load('mackpad-opts', {}), DEF = { layout: 'auto', steer: 'tilt', sens: 1, flip: false, vib: true, dpad: false, lefty: false, shake: false, skin: 'auto', orient: 'auto' };
  for (var k0 in DEF) if (opts[k0] === undefined) opts[k0] = DEF[k0];
  var token = load('mackpad-id', null); if (!token) { token = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); store('mackpad-id', token); }
  if (Q.get('dev')) token += '-' + Q.get('dev').replace(/\W/g, '').slice(0, 8);            // for testing several controllers in one browser
  var cfg = { game: '', layout: 'gamepad', playing: true, player: 0, color: '#3fb8ff' };
  var LAYOUTS = ['auto', 'gamepad', 'wheel', 'bass'], LNAME = { auto: 'Auto', gamepad: 'Gamepad', wheel: 'Wheel', bass: 'Bass', menu: 'Menu' };
  var BASS_BTN = { 3: [2, 0, 1], 4: [4, 2, 0, 1], 5: [4, 2, 0, 1, 5] }, BASS_COL = ['#27d3c3', '#ff3f9a', '#ffc928', '#9a4dff', '#ff8a1f'];
  var ORIENTS = ['auto', 'landscape', 'portrait'], SKINS = ['auto', 'karah', 'felix', 'oliver', 'eli', 'laurel', 'rick', 'courtnee'], SKIN_NAME = ['Auto', 'Purple star', 'Lightning', 'Dragon', 'Wings', 'Heart', 'Flame', 'Keytar'];

  /* ================================================================ pictures (pad/art). Every control is first drawn with CSS
     alone, so the controller works at once; when all the pictures of a layout have arrived they are put on together.
     A picture that fails to load is simply left out and that control keeps its CSS look. */
  var ART = new URL('art/', location.href).href, AV = '?v=3', NOART = Q.has('noart'), artSt = {}, artCb = {}, artImg = {}, artSrc = {};
  /* a game can send its own pictures (cfg.art: a folder address ending in /). Any picture it does not have falls back to the
     standard one in pad/art. The Morrfish Arcade join screen (?b=arcade) has its own background the same way. */
  var BRAND = Q.get('b') === 'arcade' ? 'arcade' : '', GART = '';
  if (!BRAND && !Q.get('b') && !(Q.get('c') && !Q.get('t'))) { var lb = load('mackpad-code', null); if (lb && lb.b === 'arcade' && Date.now() - lb.t < 6 * 3600e3) BRAND = 'arcade'; }   // opened again without the QR link (reload, home screen): same library as last time
  var BRAND_ART = BRAND ? { 'bg-join': new URL('../../arcade/pad-art/arcade-join.webp', location.href).href } : {};
  function akey(n) { return GART + '|' + n; }
  function srcs(n) { var l = []; if (GART) l.push(GART + n + '.webp'); if (BRAND_ART[n]) l.push(BRAND_ART[n]); l.push(ART + n + '.webp' + AV); return l; }
  function artLoad(n, cb) {
    var k = akey(n);
    if (NOART || artSt[k] === 1) { cb(); return; }
    if (artSt[k] === 2) { if (now() - artImg[k] < 15000) { cb(); return; } delete artSt[k]; }      // failed a moment ago: do not hammer; later, try again
    if (artCb[k]) { artCb[k].push(cb); return; }
    artCb[k] = [cb];
    var list = srcs(n), done = function (ok, im) { if (!artCb[k]) return; artSt[k] = ok ? 1 : 2; artImg[k] = ok ? im : now(); var l = artCb[k]; delete artCb[k]; l.forEach(function (f) { f(); }); };
    (function next(i) {
      if (i >= list.length) { done(false); return; }
      var im = new Image(); im.onload = function () { if (im.naturalWidth > 0) { artSrc[k] = list[i]; done(true, im); } else next(i + 1); }; im.onerror = function () { next(i + 1); };
      im.src = list[i];
    })(0);
  }
  function artAll(list, cb) { var left = list.length; if (!left) { cb(); return; } list.forEach(function (n) { artLoad(n, function () { if (!--left) cb(); }); }); }
  function has(n) { return artSt[akey(n)] === 1; }
  function css(n) { return 'url("' + (artSrc[akey(n)] || srcs(n)[srcs(n).length - 1]) + '")'; }
  /* items: [element, picture, pressed picture (optional), class to add (default "pic"), CSS variable (default --img)] */
  function dress(root, items, then) {
    if (NOART) return;
    items = items.filter(function (it) { return it[0]; });
    var names = {}; items.forEach(function (it) { names[it[1]] = 1; if (it[2]) names[it[2]] = 1; });
    artAll(Object.keys(names), function () {
      if (!root.isConnected && root !== document.body) return;
      var any = false;
      items.forEach(function (it) {
        if (!has(it[1]) || (it[2] && !has(it[2]))) return;
        it[0].style.setProperty(it[4] || '--img', css(it[1])); if (it[2]) { it[0].style.setProperty('--on', css(it[2])); it[0].classList.add('two'); }
        it[0].classList.add(it[3] || 'pic'); it[0].classList.toggle('gpic', !!GART && artSrc[akey(it[1])] === GART + it[1] + '.webp'); any = true;
      });
      if (any) root.classList.add('art'); if (then) then();
    });
  }
  /* player medals: four colours, players 5 to 8 use them again with the colour turned a little */
  var BADGE = ['cyan', 'pink', 'lime', 'gold', 'cyan', 'gold', 'lime', 'pink'], BADGE_HUE = [0, 0, 0, 0, 75, -15, 45, 30];
  function badge(elm, player) {
    var i = ((player | 0) - 1) % 8; if (i < 0) { elm.classList.remove('pic'); return; }
    dress(document.body, [[elm, 'badge-' + BADGE[i]]], function () { elm.style.setProperty('--hue', BADGE_HUE[i] + 'deg'); });
  }
  /* colour helpers for the lane buttons: the four painted buttons are used when a lane's colour is close to one of them,
     any other colour is made from the cyan button by turning only the cap's hue (the base keeps its colours) */
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, s, l]; }
  function rgb(h, s, l) { var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0; if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; } return [(r + m) * 255, (g + m) * 255, (b + m) * 255]; }
  function hexHsl(c) { var m = /^#([0-9a-f]{6})/i.exec(c) || (/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(c) ? [0, c.slice(1).replace(/./g, '$&$&')] : null); if (!m) return null; var n = parseInt(m[1], 16); return hsl(n >> 16, n >> 8 & 255, n & 255); }
  var LANE_ART = [['pink', 330], ['cyan', 186], ['gold', 44], ['lime', 96]], tintCache = {};
  /* two more painted buttons, asked only after the first four have had their say (so every colour that got one of those
     still gets it) and loaded only when a lane wants them: [name, hue, how far off the hue may be] */
  var LANE_MORE = [['purple', 272, 26], ['orange', 24, 12]];
  function laneMore(col) {
    var t = hexHsl(col), m = null; if (!t || t[1] <= 0.4) return null;
    if (LANE_ART.some(function (a) { return Math.abs(((t[0] - a[1] + 540) % 360) - 180) <= 14; })) return null;
    LANE_MORE.forEach(function (a) { if (!m && Math.abs(((t[0] - a[1] + 540) % 360) - 180) <= a[2]) m = 'lane-' + a[0]; });
    return m;
  }
  function laneArt(col) {                                           // -> {up: name or data url, on: ...} once pictures are in
    var t = hexHsl(col), best = null, bd = 999; if (!t) return { up: css('lane-cyan'), on: css('lane-cyan-on'), ok: has('lane-cyan') && has('lane-cyan-on') };
    LANE_ART.forEach(function (a) { var d = Math.abs(((t[0] - a[1] + 540) % 360) - 180); if (d < bd) { bd = d; best = a[0]; } });
    if (bd <= 14 && t[1] > 0.4 && has('lane-' + best) && has('lane-' + best + '-on')) return { up: css('lane-' + best), on: css('lane-' + best + '-on'), ok: true };
    var m = laneMore(col); if (m && has(m) && has(m + '-on')) return { up: css(m), on: css(m + '-on'), ok: true };
    if (!has('lane-cyan') || !has('lane-cyan-on')) return { ok: false };
    var k = col.toLowerCase(); if (!tintCache[k]) tintCache[k] = { up: tint(artImg['lane-cyan'], t), on: tint(artImg['lane-cyan-on'], t) };
    return { up: tintCache[k].up, on: tintCache[k].on, ok: !!(tintCache[k].up && tintCache[k].on) };
  }
  function tint(im, t) {
    try {
      var c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, g = c.getContext('2d'); g.drawImage(im, 0, 0);
      var d = g.getImageData(0, 0, w, h), p = d.data, i, q, o, dl = (t[2] - 0.5) * 0.45, ks = t[1] < 0.5 ? t[1] * 2 : 1;
      for (i = 0; i < p.length; i += 4) {
        if (!p[i + 3]) continue; q = hsl(p[i], p[i + 1], p[i + 2]);
        if (q[0] < 150 || q[0] > 215 || q[1] < 0.2) continue;                                  // only the cyan cap
        o = rgb(t[0], Math.min(1, q[1] * ks), clamp(q[2] + dl, 0, 1)); p[i] = o[0]; p[i + 1] = o[1]; p[i + 2] = o[2];
      }
      g.putImageData(d, 0, 0); return 'url("' + c.toDataURL('image/png') + '")';
    } catch (e) { return null; }
  }

  /* ================================================================ connection */
  var code = '', want = false, joined = false, everJoined = false, t0 = 0, attempting = false, attemptId = 0, retryT = 0, watchT = 0;
  var conn = null, pending = null, peer = null, chan = null, chanCode = '', curId = '', lastHost = 0, seq = 0;
  function hello(again) { return { t: 'hello', v: 1, id: token, name: $('name').value.trim().slice(0, 12), again: again ? 1 : 0 }; }
  var userAgain = false, autoTry = false;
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
    if (!everJoined && autoTry && waited > 4500) { stop('The game ' + code + ' was not found any more. Type the code that is on the game screen now.', true); return; }
    if (!everJoined && waited > 11000) { stop(why === 'nohost' || why === 'timeout' || why === 'closed' ? 'No game found with the code ' + code + '. Check the code on the game screen.' : why === 'offline' ? 'This phone is offline. The controller needs the internet.' : 'Could not reach the connection service. Check the internet on this phone and try again.'); return; }
    if (everJoined) lostText(waited > 150000 ? 'Still looking for the game with code ' + code + '. Is it still open?' : 'Keep this page open. It joins again by itself.');
    else jmsg(why === 'net' || why === 'offline' ? 'Still trying to connect...' : 'Looking for the game ' + code + '...');
    retryT = setTimeout(attempt, everJoined && waited > 150000 ? 5000 : 1300);
  }
  function stop(msg, soft) {                                     // back to the join screen
    want = false; joined = false; attempting = false; autoTry = false; attemptId++; clearTimeout(retryT); clearTimeout(watchT);
    dropConn(); releaseAll(); $('pad').hidden = true; $('lost').hidden = true; $('sheet').hidden = true; $('join').hidden = false; $('go').disabled = false; jmsg(msg || '', !!msg && !soft);
    if (code) store('mackpad-code', { c: code, t: Date.now(), ok: false, b: BRAND });   // do not join this one again by itself
    carry(false); if (fsNow()) fsLeave(); fsShow(); orient();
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
      var fresh = $('pad').hidden;
      clearTimeout(lostTimer); $('lost').hidden = true; $('dot').classList.remove('bad'); cfg.player = m.player | 0; showPad(); push(true);
      autoTry = false; var at = Date.now(); store('mackpad-code', { c: code, t: at, ok: true, b: BRAND }); carry(true, at); tipDone();   // a reload or the home-screen copy joins again by itself
      if (fresh) hi(cfg.player);
    }
    else if (m.t === 'ping') { if (typeof m.h === 'number') c.send({ t: 'pong', h: m.h, p: Math.round(now() * 10) / 10 }); }   // lets the game work out how old a pluck is when it arrives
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
    lastKey = key; lastSent = now(); conn.send({ t: 'i', q: ++seq, b: b, a: a, ts: stamp() });
  }
  /* when the finger really touched, on this phone's clock (the touch event's own time when the browser gives a sane one).
     The game turns it into its own clock (see host.js), so the trip through the network does not make a pluck late. */
  var touchT = 0;
  function touched(ev) { var t = ev && ev.timeStamp, n = now(); touchT = (t > 0 && t <= n + 1 && n - t < 250) ? t : n; }
  function stamp() { return Math.round((touchT || now()) * 10) / 10; }
  function sendEv(n, d) { if (conn) conn.send({ t: 'ev', n: n, d: d, ts: stamp() }); }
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
    orient();
  }
  function stickArt(s, items) { items.push([s, 'stick-base'], [s.firstChild, 'stick-top']); }
  /* the controller shell behind the gamepad: sized and placed so its two hollows sit under the stick and the buttons */
  function fitShell() {
    var v = stage.firstChild, sh = v && v.querySelector('.shell'); if (!sh || !sh.classList.contains('pic')) return;
    var a = v.querySelector('.ls'), b = v.querySelector('.face'); if (!a || !b) return;
    var S = stage.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    var ax = ra.left + ra.width / 2 - S.left, bx = rb.left + rb.width / 2 - S.left, cy = (ra.top + ra.height / 2 + rb.top + rb.height / 2) / 2 - S.top;
    var w = (bx - ax) / 0.6215, h = w * 683 / 1024, left = ax - 0.1875 * w, top = cy - 0.452 * h;
    if (0.26 * w < ra.width * 0.8) {            // upright phone: stick and buttons are too close together for the hollows, so the
      w = Math.max(S.width * 2, ra.width / 0.26 * 1.1); h = w * 683 / 1024; left = (S.width - w) / 2; top = S.height - 0.79 * h;   // middle of the shell is used as a panel behind them
    }
    sh.style.width = w.toFixed(1) + 'px'; sh.style.height = h.toFixed(1) + 'px'; sh.style.left = left.toFixed(1) + 'px'; sh.style.top = top.toFixed(1) + 'px';
  }
  window.addEventListener('resize', function () { fitShell(); setTimeout(fitShell, 350); });
  function buildPad(menu, base) {
    var P = (!menu && cfg.pad) || {}, L = menu ? { 0: 'OK', 1: 'Back' } : (P.labels || {}), two = !menu && P.sticks === 2;
    var v = el('div', 'v-pad' + (two ? ' two' : ''), null, stage), items = [], sh = el('div', 'shell', null, v), k; v.style.cssText = 'position:absolute;inset:0';
    items.push([sh, 'bg-pad']);
    if (P.shoulders !== false) { items.push([key('sh l', 'L', [4], v, L[4]), 'shoulder'], [key('sh r', 'R', [5], v, L[5]), 'shoulder']); }
    var mid = el('div', 'mid', null, v);
    items.push([key('pill', 'Select', [8], mid, L[8]), 'pill'], [key('pill', 'Start', [9], mid, L[9] || (menu ? '' : 'Pause')), 'pill']);
    if (menu) uiBtn('ex', 'Back to ' + LNAME[base].toLowerCase(), mid, function () { manualMenu = false; if (!cfg.playing) { cfg.playing = true; forced = true; } buildView(); });
    else uiBtn('ex', opts.dpad ? 'Use stick' : 'Use D-pad', mid, function () { opts.dpad = !opts.dpad; store('mackpad-opts', opts); buildView(); });
    (P.extra || []).forEach(function (x) { key('ex', x.label || 'B' + x.b, [x.b], mid, x.note); });
    if (menu || opts.dpad) dpadEl('ls', v); else stickArt(stickEl('ls', 0, v, L.ls), items);
    if (two) stickArt(stickEl('rs', 2, v, L.rs || 'Look'), items);
    var f = el('div', 'face', null, v);
    items.push([key('round y', 'Y', [3], f, L[3]), 'btn-y'], [key('round x', 'X', [2], f, L[2]), 'btn-x'], [key('round b', 'B', [1], f, L[1]), 'btn-b'], [key('round a', 'A', [0], f, L[0]), 'btn-a']);
    dress(v, items, fitShell);
  }
  /* which picture a wheel button gets: the game can say (icon: 'item' | 'drift'), otherwise by its word */
  function iconOf(x) { var i = x.icon || (/^(item|use|gift)\b/i.test(x.label || '') ? 'item' : /^drift\b/i.test(x.label || '') ? 'drift' : ''); return i === 'item' || i === 'drift' ? i : ''; }
  var forced = false;
  function buildWheel() {
    var W = cfg.wheel || {}, gas = W.gas || [7], brake = W.brake || [6], list = W.buttons || [{ b: 5, label: 'Drift', side: 'l' }, { b: 2, label: 'Item', side: 'r' }, { b: 12, label: 'Horn', side: 'r' }];
    if (opts.steer === 'tilt') tiltStart();
    var mode = steerMode(), ask = opts.steer === 'tilt' && needAsk && !tilt.granted && !tilt.none;
    var v = el('div', 'v-wheel' + (mode === 'stick' && !ask ? ' stick' : ''), null, stage), items = [[v, 'bg-wheel', null, 'bgd']]; v.style.cssText = 'position:absolute;inset:0';
    var ex = function (x, parent) { var b = key('ex', x.label, [x.b], parent, x.note), ic = iconOf(x); if (ic) items.push([b, ic, ic + '-on', 'ico']); return b; };
    var top = el('div', 'top', null, v);
    items.push([key('pill', 'Start', [9], top, W.startLabel || 'Pause'), 'pill']); uiBtn('', 'Menu', top, function () { manualMenu = true; buildView(); });
    items.push([key('brake', W.brakeLabel || 'Brake', brake, v, null, true), 'brake', 'brake-on'], [key('gas', W.gasLabel || 'Gas', gas, v, null, true), 'gas', 'gas-on']);
    if (mode === 'tilt' || ask) {
      var cl = el('div', 'col l', null, v), cr = el('div', 'col r', null, v), cc = el('div', 'rowc', null, v);
      list.forEach(function (x) { ex(x, x.side === 'l' ? cl : x.side === 'c' ? cc : cr); });
      if (ask) { var a = el('button', 'c key ask', null, v); a.type = 'button'; el('span', '', 'Tap to turn on tilt steering', a); el('small', '', 'Your phone will ask if this page may use motion', a); onTap(a, tiltAsk); }
      else {
        wheelEl = el('div', 'wheel', null, v); el('b', '', null, wheelEl); items.push([wheelEl, 'wheel']);
        uiBtn('level', 'Hold level, then tap here', v, function () { tilt.zero = tilt.raw; tilt.val = 0; if (wheelEl) wheelEl.style.transform = ''; vib(30); });
      }
    } else {
      stickArt(stickEl('ls', 0, v, 'Steer'), items);
      var blk = el('div', 'blk', null, v); list.forEach(function (x) { ex(x, blk); });
      if (opts.steer === 'tilt' && tilt.none) { var n = el('div', 'note', tilt.denied ? 'Tilt was not allowed, so steer with the stick.' : 'No tilt sensor found, so steer with the stick.', v); n.style.cssText = 'left:0;right:0;bottom:calc(var(--u)*.6)'; }
    }
    dress(v, items);
  }
  function skinNow() { var s = opts.skin && opts.skin !== 'auto' ? opts.skin : (cfg.bass && cfg.bass.skin) || 'karah'; return SKINS.indexOf(s) > 0 ? s : 'karah'; }
  function buildBass() {
    var B = cfg.bass || {}, n = clamp(B.lanes | 0 || 4, 3, 5), btns = B.buttons || BASS_BTN[n], cols = B.colors || BASS_COL, names = B.names || [];
    var v = el('div', 'v-bass' + (opts.lefty ? ' lefty' : ''), null, stage); v.style.cssText = 'position:absolute;inset:0';
    var s = el('div', 'strings', null, v); s.dataset.c = 'strings'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Bass strings: swipe across or tap to pluck');
    var skin = skinNow(), bg = el('div', 'bg', null, s), items = skin === 'karah' ? [[bg, 'bg-bass', null, 'wide', '--wide'], [bg, 'bg-bass-tall', null, 'tall', '--tall']] : [[bg, 'skin-' + skin, null, 'sq']];
    [0.25, 0.5, 0.75].forEach(function (f) { el('div', 'fret', null, s).style.top = (f * 100) + '%'; });
    var zones = [], i; for (i = 0; i < n; i++) { var z = el('div', 'lz', null, s); z.style.left = (i * 100 / n) + '%'; z.style.width = (100 / n) + '%'; z.style.setProperty('--c', cols[i]); zones.push(z); }
    var cv = el('canvas', '', null, s);
    var lanes = el('div', 'lanes', null, v), lb = [];
    for (i = 0; i < n; i++) { var b = key('lane', names[i] || String(i + 1), [], lanes); b.dataset.c = 'lane'; b.dataset.lane = i; b.style.setProperty('--c', cols[i]); b.setAttribute('aria-label', 'Lane ' + (i + 1) + ' button'); if (names[i]) b.classList.add('named'); lb.push(b); }
    var side = el('div', 'side', null, v);
    var st = el('button', 'c star', null, side); st.type = 'button'; st.dataset.c = 'star'; el('div', 'fill', null, st); el('span', '', 'Star Power', st);
    key('pill', 'Start', [9], side, 'Pause'); uiBtn('', 'Menu', side, function () { manualMenu = true; buildView(); });
    bass = { n: n, btns: btns, cols: cols, el: s, cv: cv, zones: zones, lb: lb, amp: [], ph: [], hold: [], starEl: st, raf: 0 };
    for (i = 0; i < n; i++) { bass.amp.push(0); bass.ph.push(0); bass.hold.push(0); }
    v.dataset.skin = skin; items.push([st, 'star', 'star-on'], [side.querySelector('.pill'), 'pill']);
    setStar(starLevel); drawStrings(); if (opts.shake) shakeStart();
    var B0 = bass;
    dress(v, items, function () {                                   // lane buttons: painted ones, or the cyan one turned to the lane's colour
      var pics = ['lane-pink', 'lane-pink-on', 'lane-cyan', 'lane-cyan-on', 'lane-gold', 'lane-gold-on', 'lane-lime', 'lane-lime-on'];
      cols.slice(0, n).forEach(function (c) { var m = laneMore(String(c)); if (m && pics.indexOf(m) < 0) pics.push(m, m + '-on'); });
      artAll(pics, function () {
        if (bass !== B0) return;
        lb.forEach(function (b, j) { var a = laneArt(cols[j]); if (!a.ok) return; b.style.setProperty('--img', a.up); b.style.setProperty('--on', a.on); b.classList.add('pic', 'two'); });
        if (!bass.raf) drawStrings();
      });
    });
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
    if (B.cv.width !== w || B.cv.height !== h) { B.cv.width = w; B.cv.height = h; B.el.style.setProperty('--sq', Math.ceil(Math.max(r.width, r.height)) + 'px'); }
    g = B.cv.getContext('2d'); g.clearRect(0, 0, w, h); g.lineCap = 'round'; var art = B.el.parentNode.classList.contains('art');
    for (i = 0; i < B.n; i++) {
      var cx = (i + 0.5) * w / B.n, a = B.amp[i], wid = w / B.n, thick = Math.max(2, (0.075 - i * 0.012) * wid);
      if (B.hold[i]) a = Math.max(a, 0.45); B.ph[i] += 0.9 + i * 0.12;
      var dx = a * wid * 0.22 * Math.sin(B.ph[i]);
      if (art) { var gr = g.createLinearGradient(cx - wid * 0.17, 0, cx + wid * 0.17, 0); gr.addColorStop(0, 'rgba(6,4,26,0)'); gr.addColorStop(0.5, 'rgba(6,4,26,.62)'); gr.addColorStop(1, 'rgba(6,4,26,0)'); g.fillStyle = gr; g.fillRect(cx - wid * 0.17, 0, wid * 0.34, h); thick *= 1.25; }   // a soft dark veil so the string shows on any bass
      if (a > 0.02) { g.strokeStyle = B.cols[i]; g.globalAlpha = 0.35; g.lineWidth = thick * 2.6; g.beginPath(); g.moveTo(cx, 0); g.quadraticCurveTo(cx + dx * 2, h / 2, cx, h); g.stroke(); g.beginPath(); g.moveTo(cx, 0); g.quadraticCurveTo(cx - dx * 2, h / 2, cx, h); g.stroke(); g.globalAlpha = 1; }
      g.strokeStyle = '#0006'; g.lineWidth = thick + 3 * dpr; g.beginPath(); g.moveTo(cx + 2 * dpr, 0); g.quadraticCurveTo(cx + dx * 2 + 2 * dpr, h / 2, cx + 2 * dpr, h); g.stroke();
      g.strokeStyle = a > 0.02 ? '#fff' : '#d9dbe6'; g.lineWidth = thick; g.beginPath(); g.moveTo(cx, 0); g.quadraticCurveTo(cx + dx * 2, h / 2, cx, h); g.stroke();
      g.strokeStyle = B.cols[i]; g.lineWidth = Math.max(1, thick * (art ? 0.66 : 0.4)); g.beginPath(); g.moveTo(cx, 0); g.quadraticCurveTo(cx + dx * 2, h / 2, cx, h); g.stroke();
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
    ev.preventDefault(); touched(ev); if (ptrs[ev.pointerId]) end(ptrs[ev.pointerId]);
    var p = ptrs[ev.pointerId] = {}; begin(p, e, ev.clientX, ev.clientY); touchT = 0;
    try { stage.setPointerCapture(ev.pointerId); } catch (er) { }
  });
  stage.addEventListener('pointermove', function (ev) {
    var p = ptrs[ev.pointerId]; if (!p) return; touched(ev); moved(p, ev); touchT = 0;
  });
  function moved(p, ev) {
    var t = p.c ? p.c.dataset.c : '';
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
  }
  function pup(ev) { var p = ptrs[ev.pointerId]; if (!p) return; touched(ev); if (p.c) end(p); touchT = 0; delete ptrs[ev.pointerId]; }
  stage.addEventListener('pointerup', pup); stage.addEventListener('pointercancel', pup);
  ['contextmenu', 'gesturestart', 'dblclick', 'selectstart'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }); });
  document.addEventListener('touchmove', function (e) { if (!(e.target.closest && e.target.closest('.scard,.lcard,.hcard,#join'))) e.preventDefault(); }, { passive: false });
  /* a touch that starts at the very edge of the controller must not become the iPhone's "swipe back" */
  document.addEventListener('touchstart', function (e) {
    if ($('pad').hidden || !e.cancelable || !(e.target.closest && e.target.closest('#stage,#bar'))) return;
    for (var i = 0, t; i < e.changedTouches.length; i++) { t = e.changedTouches[i]; if (t.clientX < 24 || t.clientX > window.innerWidth - 24) { e.preventDefault(); return; } }
  }, { passive: false });

  /* ================================================================ messages from the game */
  function applyCfg(m) {
    var before = wantView() + '|' + JSON.stringify([cfg.pad, cfg.wheel, cfg.bass]);
    if (forced && m.playing === false) m.playing = true; else forced = false;
    if (m.playing !== cfg.playing) manualMenu = false;
    var ga = typeof m.art === 'string' && /^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)[:\/])[^"'()\\\s]+\/$/.test(m.art) ? m.art : '';
    if (ga !== GART) { GART = ga; view = ''; }
    cfg = m; if (!cfg.layout) cfg.layout = 'gamepad';
    document.documentElement.style.setProperty('--pc', /^#[0-9a-f]{3,8}$/i.test(m.color || '') ? m.color : '#3fb8ff');
    $('pnum').textContent = 'P' + (m.player || '?'); badge($('pnum'), m.player); gameText();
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
  function jmsg(t, bad) { var m = $('jmsg'); m.textContent = t; m.classList.toggle('bad', !!bad); helper(bad ? 'huh' : 'point'); }
  function lostText(t) { $('lostP').textContent = t; }
  /* Uncle Courtnee on the join screen: points at the phone, looks puzzled at a wrong code, thumbs up when you are in */
  function helper(mood) { var h = $('helper'); if (h) h.dataset.mood = mood; }
  var hiT = 0;
  function hi(player) {
    var h = $('hi'); if (!h) return; $('hiN').textContent = 'P' + (player || '?'); $('hiT').textContent = 'You are in!'; badge($('hiN'), player);
    h.hidden = false; h.classList.remove('go'); void h.offsetWidth; h.classList.add('go'); clearTimeout(hiT); hiT = setTimeout(function () { h.hidden = true; }, 1700);
  }
  dress(document.body, [[$('join'), 'bg-join', null, 'bgd'], [$('helper'), 'courtnee-point'], [$('helper'), 'courtnee-huh', null, 'pic2', '--img2'], [$('hiC'), 'courtnee-ok'], [$('lostC'), 'courtnee-huh']]);
  var lock = null;                                               // keep the screen on; the browser drops it when the page is hidden, so it is asked for again each time the page shows
  function wake() { try { if (navigator.wakeLock && want && document.visibilityState === 'visible' && (!lock || lock.released)) navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () { }); } catch (e) { } }

  /* ================================================================ full screen
     Three kinds of phone:  'api'  the browser can do it (Android, iPad, computers): asked for on the Connect tap, by the
                                   button in the top bar and in Settings, and again on the next tap when it got lost
                            'ios'  iPhone Safari cannot; the only real full screen there is "Add to Home Screen", so the
                                   button shows how ('ios2' = another iPhone browser: the same steps, via Safari)
                            'none' already running from the home screen, or a browser inside another app: no button */
  var ROOT = document.documentElement, UA = navigator.userAgent || '', NOFS = Q.has('nofs');
  function mm(q) { try { return !!matchMedia(q).matches; } catch (e) { return false; } }
  var fsReq = ROOT.requestFullscreen || ROOT.webkitRequestFullscreen, fsOut = document.exitFullscreen || document.webkitExitFullscreen;
  var fsApi = !!(fsReq && fsOut && document.fullscreenEnabled !== false && (document.fullscreenEnabled || document.webkitFullscreenEnabled !== false));
  var appFull = mm('(display-mode: fullscreen)'), standalone = navigator.standalone === true || appFull || mm('(display-mode: standalone)') || mm('(display-mode: minimal-ui)');
  var iPhone = /iPhone|iPod/.test(UA), iosOther = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\//.test(UA);
  var iosSafari = iPhone && /Safari\//.test(UA) && /Version\//.test(UA) && !iosOther && !/GSA\/|FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|musical_ly|Pinterest|Twitter|LinkedInApp|DuckDuckGo/.test(UA);
  var fsKind = appFull || (iPhone && standalone) ? 'none' : fsApi ? 'api' : iosSafari ? 'ios' : (iPhone && iosOther) ? 'ios2' : 'none';
  var fsPref = load('mackpad-fs', ''), fsOwn = false, fsBusy = 0, fsAt = 0, fsQuick = 0, fsFails = 0, fsGiveUp = false, coarse = mm('(pointer:coarse)');
  function fsNow() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  /* should this phone be in full screen by itself? (not when the player turned it off, and not on a computer unless asked) */
  function fsAuto() { return fsKind === 'api' && !NOFS && !fsGiveUp && fsPref !== 'off' && (fsPref === 'on' || coarse); }
  function fsEnter(asked) {
    if (fsKind !== 'api' || fsNow() || now() < fsBusy) return;
    fsBusy = now() + 700; var p = null;
    try { p = fsReq.call(ROOT, { navigationUI: 'hide' }); } catch (e) { try { p = fsReq.call(ROOT); } catch (e2) { fsBusy = 0; fsFail(asked); return; } }
    if (p && p.then) p.then(function () { fsBusy = 0; fsFails = 0; }, function () { fsBusy = 0; fsFail(asked); });
  }
  function fsFail(asked) {                                       // a browser inside another app often says no: say so once when asked, never nag
    if (iPhone && !standalone) { fsKind = iosSafari ? 'ios' : iosOther ? 'ios2' : 'none'; fsShow(); if (asked && fsKind !== 'none') openHelp(); return; }   // an iPhone that only pretends
    if (asked) toast('This browser would not go full screen. Try opening this page in Chrome or Safari.');
    if (++fsFails >= 3) fsGiveUp = true; fsShow();
  }
  function fsLeave() { fsOwn = true; try { var p = fsOut.call(document); if (p && p.catch) p.catch(function () { fsOwn = false; }); } catch (e) { fsOwn = false; } }
  function fsChange() {
    if (fsNow()) fsAt = now();
    else {                                                        // lost twice right after going in (a browser that will not stay): stop pulling the player back in
      if (!fsOwn) { if (fsAt && now() - fsAt < 2500) { if (++fsQuick >= 2) fsGiveUp = true; } else fsQuick = 0; }
      fsOwn = false; orientNow = '';
    }
    fsShow(); orient(); wake();
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { document.addEventListener(n, fsChange); });
  if (!ROOT.requestFullscreen) document.addEventListener('webkitfullscreenerror', function () { fsBusy = 0; fsFail(false); });
  function fsShow() {
    var b = $('fsb'), on = !!fsNow(); if (!b) return;
    b.hidden = fsKind === 'none'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.classList.toggle('need', !on && fsAuto() && !$('pad').hidden);          // lit up: the next tap anywhere brings full screen back
    b.lastChild.textContent = on ? 'Exit' : 'Full screen'; b.setAttribute('aria-label', on ? 'Leave full screen' : fsKind === 'api' ? 'Full screen' : 'How to make this full screen');
  }
  function fsSet(on) {                                            // the player's own choice (button or Settings); it is remembered
    fsPref = on ? 'on' : 'off'; store('mackpad-fs', fsPref); fsGiveUp = false; fsQuick = 0; fsFails = 0;
    if (on) fsEnter(true); else if (fsNow()) fsLeave(); fsShow();
  }
  onTap($('fsb'), function () { if (fsKind === 'api') fsSet(!fsNow()); else openHelp(); });
  /* full screen was lost (swiped out, rotated, another app, a permission question): the next tap on anything brings it back.
     Nothing is stopped here, so the same touch still presses its button. A touch only counts as "the player asked" when the
     finger lifts, which is why this listens to the end of the touch. */
  function fsTap(ev) {
    if ($('pad').hidden || fsNow() || !fsAuto()) return;
    var t = ev.target; if (t && t.closest && t.closest('#fsb,#fshelp,.fsrow,input')) return;
    fsEnter(false);
  }
  ['pointerup', 'touchend', 'click'].forEach(function (n) { document.addEventListener(n, fsTap, true); });
  /* turning: the wheel is held sideways, so in full screen the phone is kept that way; the player can pick in Settings */
  var orientNow = '';
  function orient() {
    try {
      var so = screen.orientation; if (!so || typeof so.lock !== 'function') return;
      var w = !(fsNow() || standalone) || $('pad').hidden ? '' : opts.orient === 'landscape' || opts.orient === 'portrait' ? opts.orient : baseLayout() === 'wheel' ? 'landscape' : '';
      if (w === orientNow) return; orientNow = w;
      if (w) { var p = so.lock(w); if (p && p.catch) p.catch(function () { }); } else if (so.unlock) so.unlock();
    } catch (e) { }
  }
  /* --- iPhone: how to put it on the Home Screen, and taking the code and the name along ---
     An iPhone opens a home-screen page with nothing remembered from Safari, so the code and name ride in the address:
     the manifest (which would pin the address to "./") is taken off on an iPhone, and the address is kept up to date. */
  if (iPhone && !standalone) { var mani = $('mani'); if (mani && mani.parentNode) mani.parentNode.removeChild(mani); }
  function carry(on, at) {
    if (!iPhone || standalone) return;
    try {
      var u = new URLSearchParams(location.search); u.delete('c'); u.delete('t'); u.delete('n');
      if (BRAND) u.set('b', BRAND);
      if (on) { u.set('c', code); u.set('t', String(at || Date.now())); var nm = $('name').value.trim().slice(0, 12); if (nm) u.set('n', nm); }
      var q = u.toString().replace(/=(?=&|$)/g, ''); history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
    } catch (e) { }
  }
  function tipDone() { if ($('fstip').hidden && load('mackpad-tip', 0)) return; $('fstip').hidden = true; store('mackpad-tip', 1); }
  function openHelp() {
    releaseAll(); tipDone(); $('sheet').hidden = true;
    $('fshelpLead').textContent = fsKind === 'ios2' ? 'An iPhone only does this from the Home Screen. Open this page in Safari, then:' : 'An iPhone only does this from the Home Screen. It takes a moment:';
    $('fshelpNote').textContent = joined ? 'Your name and code go along, so it joins this game by itself. If it asks, type the code again.' : 'Best to connect first. Then your name and code go along, and it joins by itself.';
    $('fshelp').hidden = false; try { $('fshelpX').focus({ preventScroll: true }); } catch (e) { }
  }
  function closeHelp() { $('fshelp').hidden = true; }
  $('fshelpX').addEventListener('click', closeHelp); $('fshelpOk').addEventListener('click', closeHelp);
  $('fshelp').addEventListener('click', function (e) { if (e.target === this) closeHelp(); });
  $('fstipX').addEventListener('click', tipDone); $('fstipHow').addEventListener('click', openHelp);
  if (fsKind === 'ios' && !NOFS && !load('mackpad-tip', 0)) $('fstip').hidden = false;   // once, small, never again after the X or the first game
  var toastT = 0;
  function toast(t) { var e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { e.hidden = true; }, 4500); }
  fsShow();

  function showPad() { $('join').hidden = true; $('pad').hidden = false; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); wake(); if (!view) buildView(); fsShow(); orient(); }
  function join(ev, auto) {
    if (ev) ev.preventDefault();
    var c = $('code').value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); $('code').value = c;
    if (c.length !== 4) { jmsg('Type the 4 letters shown on the game screen.', true); $('code').focus(); return; }
    code = c; store('mackpad-name', $('name').value.trim().slice(0, 12)); store('mackpad-code', { c: c, t: Date.now(), ok: false, b: BRAND });
    want = true; everJoined = false; autoTry = auto === true; t0 = Date.now(); view = ''; $('go').disabled = true; jmsg(autoTry ? 'Looking for your game ' + c + '...' : 'Connecting to ' + c + '...');
    if (!autoTry && fsAuto()) fsEnter(false);                    // the Connect tap is what lets the browser go full screen
    wake(); attempt();
  }
  $('jform').addEventListener('submit', join);
  $('code').addEventListener('input', function () { helper('point'); var v = this.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); if (v !== this.value) this.value = v; if (v.length === 4 && !$('name').value) $('name').focus(); });
  $('lostRetry').addEventListener('click', function () { t0 = Date.now(); attempt(); });
  $('lostLeave').addEventListener('click', function () { stop(''); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { wake(); if (want && !conn) attempt(); } else releaseAll(); });
  window.addEventListener('online', function () { if (want && !conn) attempt(); });
  window.addEventListener('pagehide', function () { releaseAll(); if (conn) conn.send({ t: 'away' }); leaving = true; });
  window.addEventListener('pageshow', function () { if (leaving) { leaving = false; push(true); } });   // tell the game at once; the player number is kept
  window.addEventListener('orientationchange', function () { setTimeout(function () { if (bass && !bass.raf) drawStrings(); fsShow(); }, 300); });

  onTap($('lay'), function () { opts.layout = LAYOUTS[(LAYOUTS.indexOf(opts.layout) + 1) % LAYOUTS.length]; store('mackpad-opts', opts); manualMenu = false; buildView(); });
  /* --- settings --- */
  function seg(parent, labels, cur, fn) { var s = el('div', 'seg', null, parent); labels.forEach(function (l, i) { var b = el('button', '', l, s); b.type = 'button'; b.setAttribute('aria-pressed', i === cur ? 'true' : 'false'); b.addEventListener('click', function () { Array.prototype.forEach.call(s.children, function (c, j) { c.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); fn(i); }); }); return s; }
  function row(body, title, sub) { var r = el('div', 'srow', null, body), l = el('div', 'sl', title, r); if (sub) el('small', '', sub, l); return r; }
  function setOpt(k, v) { opts[k] = v; store('mackpad-opts', opts); if (k === 'steer' && v === 'tilt') { tilt.none = false; tilt.denied = false; } buildView(); }
  function openSheet() {
    releaseAll(); var b = $('sbody'); b.textContent = '';
    seg(row(b, 'Layout', 'Auto lets the game pick'), ['Auto', 'Gamepad', 'Wheel', 'Bass'], LAYOUTS.indexOf(opts.layout), function (i) { manualMenu = false; setOpt('layout', LAYOUTS[i]); });
    if (fsKind === 'api') seg(row(b, 'Full screen', 'Hides the bars of the browser'), ['On', 'Off'], fsNow() || fsAuto() ? 0 : 1, function (i) { fsSet(!i); }).parentNode.classList.add('fsrow');
    else if (fsKind !== 'none') { var hb = el('button', 'sbtn', 'Show me how', row(b, 'Full screen', 'On an iPhone: add this page to the Home Screen')); hb.type = 'button'; hb.addEventListener('click', openHelp); }
    else if (!standalone) row(b, 'Full screen', 'This browser cannot do it. Open this page in Chrome or Safari for full screen.');
    if (fsKind !== 'ios' && fsKind !== 'ios2' && screen.orientation && typeof screen.orientation.lock === 'function') seg(row(b, 'Turn the screen', 'Auto keeps the wheel sideways. Works in full screen'), ['Auto', 'Landscape', 'Portrait'], Math.max(0, ORIENTS.indexOf(opts.orient)), function (i) { opts.orient = ORIENTS[i]; store('mackpad-opts', opts); orient(); });
    seg(row(b, 'Left thumb', 'Gamepad layout'), ['Stick', 'D-pad'], opts.dpad ? 1 : 0, function (i) { setOpt('dpad', !!i); });
    seg(row(b, 'Steering', 'Wheel layout'), ['Tilt the phone', 'Thumb stick'], opts.steer === 'tilt' ? 0 : 1, function (i) { setOpt('steer', i ? 'stick' : 'tilt'); });
    seg(row(b, 'Tilt strength', 'How far you have to tilt'), ['Gentle', 'Medium', 'Twitchy'], opts.sens, function (i) { setOpt('sens', i); });
    seg(row(b, 'Tilt direction', 'Flip it if the kart turns the wrong way'), ['Normal', 'Flipped'], opts.flip ? 1 : 0, function (i) { setOpt('flip', !!i); });
    seg(row(b, 'Bass look', 'Auto matches who is playing'), SKIN_NAME, Math.max(0, SKINS.indexOf(opts.skin)), function (i) { setOpt('skin', SKINS[i]); });
    seg(row(b, 'Left-handed bass', 'Puts Star Power on the other side'), ['Off', 'On'], opts.lefty ? 1 : 0, function (i) { setOpt('lefty', !!i); });
    seg(row(b, 'Shake for Star Power', 'Bass layout'), ['Off', 'On'], opts.shake ? 1 : 0, function (i) {
      if (i && window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') { try { DeviceMotionEvent.requestPermission().then(function (r) { if (r === 'granted') shakeStart(); }).catch(function () { }); } catch (e) { } }
      setOpt('shake', !!i); if (i) shakeStart();
    });
    seg(row(b, 'Buzz when you press', 'Not every phone can buzz'), ['Off', 'On'], opts.vib ? 1 : 0, function (i) { setOpt('vib', !!i); if (i) vib(30); });
    var r = row(b, 'Your name'), inp = el('input', '', null, r); inp.type = 'text'; inp.maxLength = 12; inp.value = $('name').value; inp.setAttribute('aria-label', 'Your name'); inp.autocomplete = 'off';
    inp.addEventListener('change', function () { $('name').value = inp.value.trim().slice(0, 12); store('mackpad-name', $('name').value); if (conn) conn.send({ t: 'name', name: $('name').value }); if (joined) carry(true); });
    var r2 = row(b, 'Game code ' + code, 'Leaving frees your player number'), lv = el('button', 'sbtn warn', 'Leave the game', r2); lv.type = 'button';
    lv.addEventListener('click', function () { if (conn) conn.send({ t: 'bye' }); setTimeout(function () { stop(''); }, 60); });
    $('sheet').hidden = false;
  }
  onTap($('gear'), openSheet);
  $('sheetX').addEventListener('click', function () { $('sheet').hidden = true; });

  /* --- start --- */
  $('name').value = load('mackpad-name', '') || '';
  /* the code: from the QR link (?c=), or the last one used on this phone (kept 6 hours). After a reload, or when the page is
     opened from the home screen (an iPhone brings ?c=..&t=when in its address, see carry()), a game this phone was in is
     looked for again by itself for a few seconds; if it is gone the code just stays in the box. */
  var FRESH = 6 * 3600e3, qc = (Q.get('c') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), qt = +Q.get('t') || 0, lastC = load('mackpad-code', null), autoC = '';
  if (!lastC || typeof lastC.c !== 'string' || !(Date.now() - lastC.t < FRESH)) lastC = null;
  if (qc && qt && (!(Date.now() - qt < FRESH) || qt > Date.now() + 6e4 || (lastC && lastC.t > qt))) qc = '';   // a carried code that is old, or older than what this phone did since
  if (qc && !qt) { $('code').value = qc; jmsg('Tap Connect to join the game ' + qc + '.'); }
  else if (qc) { $('code').value = autoC = qc; }
  else if (lastC) { $('code').value = lastC.c; if (lastC.ok) autoC = lastC.c; }
  if (Q.get('n') && (!qt || !$('name').value)) $('name').value = Q.get('n').slice(0, 12);
  /* the Morrfish Arcade sends phones to this same page with ?b=arcade: name the arcade on the join screen */
  if (BRAND === 'arcade') {
    document.title = 'Phone Controller: Morrfish Arcade';
    var bh = document.querySelector('#join h1'), bf = document.querySelector('#join .fine');
    if (bh) bh.innerHTML = 'Morrfish <span>Arcade</span>';
    if (bf) bf.textContent = 'On the game, tap the Phone button at the top (or press F2) to see the code. Your name is only shown on that game screen.';
  }
  window.MackPadPhone = { state: function () { return { joined: joined, view: view, player: cfg.player, code: code, mask: mask(), axes: axes.slice(), tilt: tilt.val, game: cfg.game, base: baseLayout(), fs: !!fsNow(), fsKind: fsKind, fsPref: fsPref, fsNeed: $('fsb').classList.contains('need'), standalone: standalone, orient: orientNow, art: !!(stage.firstChild && stage.firstChild.classList && stage.firstChild.classList.contains('art')), skin: view === 'bass' ? skinNow() : '', pics: document.querySelectorAll('#stage .pic').length }; }, art: function () { return JSON.parse(JSON.stringify(artSt)); } };
  /* get the pictures of the layout most likely to be next while the player is still typing the code */
  if (!NOART) setTimeout(function () { artAll(['badge-cyan', 'courtnee-ok', 'bg-pad', 'stick-base', 'stick-top', 'btn-a', 'btn-b', 'btn-x', 'btn-y', 'pill', 'shoulder'], function () { }); }, 600);
  if (autoC && !Q.has('noauto')) join(null, true);
})();

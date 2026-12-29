/* MackPad host: lets phones join a game as controllers. Include on any game page:
     <script src="../../pad/host.js?v=5" data-game="My Game" data-layout="gamepad"></script>
   Phones show up as extra standard gamepads in navigator.getGamepads(), so a game that already works with a
   controller needs no other code. See pad/README.md for everything else (layouts, string events, feedback).
   Nothing is loaded or connected until the player opens the phone-controller panel (or a session was already
   started on an earlier page in this tab). Add ?padlocal=1 to test with two tabs of one browser and no internet. */
(function () {
  'use strict';
  if (window.MackPad) return;
  var script = document.currentScript, src = script && script.src || 'pad/host.js';
  var BASE = src.replace(/[^\/]*(\?.*)?$/, ''), VER = (/[?&]v=([\w.]+)/.exec(src) || [0, '1'])[1];
  var PUBLIC = 'https://morrfish.github.io/PassionsPathways/mack-family-galaxy/pad/';
  var PREFIX = 'mackpad-', SKEY = 'mackpad-session', MAX = 8, GRACE = 30000, MINHOLD = 70, SILENT = 3000, MAXLAG = 250;
  var LETTERS = 'BCDFGHJKMNPQRSTVWXYZ';                       // no vowels (no words), no I, L or O
  var COLORS = ['#3fb8ff', '#ff5f8a', '#b6f03c', '#ffd23f', '#b98bff', '#ff9d3f', '#5fd38a', '#ff6b5b'];
  var ds = script && script.dataset || {};
  var cfg = { brand: ds.brand || '', art: ds.art || '', game: ds.game || document.title || 'Mack Family Galaxy', layout: ds.layout || 'gamepad', playing: null, corner: ds.corner || 'tr', launcher: ds.launcher !== 'off', hotkey: 'F2' };
  var LOCAL = /[?&]padlocal=1/.test(location.search);
  var S = { code: null, local: LOCAL, slots: [], kicked: [] };   // slot: {token,name,player,conn,connected,lastSeen,awayAt,pad,rel}
  var status = 'off', statusMsg = '', peer = null, chan = null, started = false, resuming = false;
  var lastPing = 0, vpads = [], listeners = {}, panelOpen = false, mute = false, lastCfg = '', playingNow = true;
  var now = function () { return (window.performance && performance.now) ? performance.now() : Date.now(); };

  /* ---------------------------------------------------------------- virtual gamepads */
  var realGet = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : function () { return []; };
  function realPads() { var r; try { r = realGet() || []; } catch (e) { r = []; } var out = [], i; for (i = 0; i < r.length; i++) out.push(r[i]); while (out.length && !out[out.length - 1]) out.pop(); return out; }
  function pressedAny(list) { for (var i = 0; i < list.length; i++) { var p = list[i]; if (!p || !p.buttons) continue; for (var j = 0; j < p.buttons.length; j++) if (p.buttons[j] && p.buttons[j].pressed) return true; } return false; }
  function getGamepads() {
    if (!vpads.length && !panelOpen && !mute) { try { return realGet(); } catch (e) { return []; } }
    var out = realPads();
    for (var i = 0; i < vpads.length; i++) { vpads[i].index = out.length; out.push(vpads[i]); }
    if (panelOpen) return [];                                   // the panel has the controllers while it is open
    if (mute) { if (pressedAny(out)) return []; mute = false; } // and until the button that closed it is let go
    return out;
  }
  try { navigator.getGamepads = getGamepads; } catch (e) { }
  if (navigator.getGamepads !== getGamepads) { try { Object.defineProperty(navigator, 'getGamepads', { value: getGamepads, configurable: true, writable: true }); } catch (e) { } }

  function VPad(slot) {
    var b = [], i; for (i = 0; i < 17; i++) b.push({ pressed: false, touched: false, value: 0 });
    this.id = 'MackPad phone (player ' + slot.player + ')'; this.index = 0; this.connected = true; this.mapping = 'standard'; this.timestamp = now();
    this.axes = [0, 0, 0, 0]; this.buttons = b; this.mackpad = true; this.player = slot.player; this.hapticActuators = [];
    this.vibrationActuator = { type: 'dual-rumble', effects: ['dual-rumble'], playEffect: function (t, p) { sendSlot(slot, { t: 'fb', d: { rumble: Math.min(1000, (p && p.duration) || 120) } }); return Promise.resolve('complete'); }, reset: function () { return Promise.resolve('complete'); } };
  }
  function padEvent(name, pad) { var e; try { e = new Event(name); } catch (er) { e = document.createEvent('Event'); e.initEvent(name, false, false); } try { Object.defineProperty(e, 'gamepad', { value: pad }); } catch (er) { e.gamepad = pad; } try { window.dispatchEvent(e); } catch (er) { } }
  function sortPads() { vpads = S.slots.filter(function (s) { return s.pad; }).sort(function (a, b) { return a.player - b.player; }).map(function (s) { return s.pad; }); }
  function addPad(slot) { if (slot.pad) return; slot.pad = new VPad(slot); slot.rel = {}; sortPads(); padEvent('gamepadconnected', slot.pad); }
  function dropPad(slot) { if (!slot.pad) return; var p = slot.pad; neutral(slot); slot.pad = null; p.connected = false; sortPads(); padEvent('gamepaddisconnected', p); }
  function neutral(slot) { var p = slot.pad; if (!p) return; for (var i = 0; i < 17; i++) setBtn(slot, i, false, true); p.axes[0] = p.axes[1] = p.axes[2] = p.axes[3] = 0; }
  function setBtn(slot, i, down, force, w) {
    var p = slot.pad, b = p.buttons[i], t = now();
    if (down) { if (slot.rel[i]) { clearTimeout(slot.rel[i].timer); delete slot.rel[i]; } if (!b.pressed) { b.pressed = b.touched = true; b.value = 1; b.at = t; p.timestamp = t; emit('button', { player: slot.player, button: i, pressed: true, at: w ? w.at : t, lag: w ? w.lag : 0, timed: !!(w && w.timed) }); } return; }
    if (!b.pressed) return;
    var left = force ? 0 : MINHOLD - (t - (b.at || 0));           // a very quick tap still lasts a few frames
    if (left > 0) { if (!slot.rel[i]) slot.rel[i] = { timer: setTimeout(function () { delete slot.rel[i]; if (slot.pad === p) up(); }, left) }; return; }
    if (slot.rel[i]) { clearTimeout(slot.rel[i].timer); delete slot.rel[i]; }
    up(w);
    function up(w) { var t2 = now(); b.pressed = b.touched = false; b.value = 0; p.timestamp = t2; emit('button', { player: slot.player, button: i, pressed: false, at: w ? w.at : t2, lag: w ? w.lag : 0, timed: !!(w && w.timed) }); }
  }
  /* ---- when did the finger really touch? A phone (pad.js v3 on) puts its own clock's time on what it sends. A ping / pong
     every second or so tells us how far that clock is from ours (the answer that came back fastest is the best guess), so
     `at` is the touch in this page's performance.now() time and `lag` how many ms ago that was. With no time on the
     message (an older controller page) or no answer yet, `at` is simply now. A guess can never move a touch by more
     than MAXLAG ms, and never into the future. */
  function when(slot, m) {
    var t = now(), y = slot.sync;
    if (!y || y.off == null || typeof m.ts !== 'number') return { at: t, lag: 0, timed: false };
    var lag = t - (m.ts + y.off); lag = lag < 0 ? 0 : lag > MAXLAG ? MAXLAG : lag;
    return { at: t - lag, lag: Math.round(lag * 10) / 10, timed: true };
  }
  function pong(slot, m) {
    var t = now(), y = slot.sync; if (!y || typeof m.h !== 'number' || typeof m.p !== 'number') return;
    var rtt = t - m.h; if (rtt < 0 || rtt > 3000) return;
    y.list.push({ rtt: rtt, off: m.h + rtt / 2 - m.p, t: t });
    y.list = y.list.filter(function (x) { return t - x.t < 20000; }).slice(-12);
    var best = y.list[0]; y.list.forEach(function (x) { if (x.rtt < best.rtt) best = x; });
    y.off = best.off; y.rtt = best.rtt;
  }
  function ping(slot) { sendSlot(slot, { t: 'ping', h: Math.round(now() * 10) / 10 }); }
  function applyInput(slot, m) {
    if (!slot.pad) return;
    if (typeof m.q === 'number') { if (slot.seq != null && m.q <= slot.seq && slot.seq - m.q < 5000) return; slot.seq = m.q; }
    var p = slot.pad, mask = m.b | 0, a = m.a || [], i, v, moved = mask !== 0, w = when(slot, m);
    for (i = 0; i < 17; i++) setBtn(slot, i, !!(mask >> i & 1), false, w);
    for (i = 0; i < 4; i++) { v = +a[i] || 0; v = v < -1 ? -1 : v > 1 ? 1 : v; if (Math.abs(v) > 0.25) moved = true; p.axes[i] = v; }
    p.timestamp = now();
    if (moved) active(true);
    emit('input', { player: slot.player, pad: p, buttons: mask, axes: p.axes, at: w.at, lag: w.lag, timed: w.timed });
  }
  var root = document.documentElement, isActive = false;
  function active(on) { if (on === isActive) return; isActive = on; root.classList.toggle('mackpad-active', on); MackPad.active = on; }
  ['touchstart', 'mousedown', 'keydown'].forEach(function (n) { window.addEventListener(n, function (e) { if (e.isTrusted !== false && !(e.target === hostEl)) active(false); }, true); });

  /* ---------------------------------------------------------------- events for games */
  function emit(name, d) { var l = listeners[name]; if (!l) return; for (var i = 0; i < l.length; i++) { try { l[i](d); } catch (e) { if (window.console) console.error(e); } } }

  /* ---------------------------------------------------------------- session */
  function newCode() { var c = ''; for (var i = 0; i < 4; i++) c += LETTERS[Math.random() * LETTERS.length | 0]; return c; }
  function saveSession() { try { if (!S.code) { sessionStorage.removeItem(SKEY); return; } sessionStorage.setItem(SKEY, JSON.stringify({ code: S.code, local: S.local, t: Date.now(), kicked: S.kicked.slice(-20), slots: S.slots.map(function (s) { return { token: s.token, name: s.name, player: s.player }; }) })); } catch (e) { } }
  function loadSession() { try { var o = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); if (o && /^[A-Z]{4}$/.test(o.code) && Date.now() - o.t < 6 * 3600e3) return o; } catch (e) { } return null; }
  function slotBy(token) { for (var i = 0; i < S.slots.length; i++) if (S.slots[i].token === token) return S.slots[i]; return null; }
  function slotOf(player) { for (var i = 0; i < S.slots.length; i++) if (S.slots[i].player === player) return S.slots[i]; return null; }
  function freeNumber() { for (var n = 1; n <= MAX; n++) if (!slotOf(n)) return n; return 0; }
  function cleanName(n, player) { n = String(n == null ? '' : n).replace(/[^\w .\-'!]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12); return n || 'Player ' + player; }

  function setStatus(s, msg) { status = s; statusMsg = msg || ''; render(); }
  function cfgMsg(slot) {
    var c = { t: 'cfg', game: cfg.game, layout: cfg.layout, playing: playingNow, player: slot ? slot.player : 0, color: slot ? COLORS[(slot.player - 1) % COLORS.length] : '', count: S.slots.length };
    ['pad', 'wheel', 'bass', 'art'].forEach(function (k) { if (cfg[k]) c[k] = cfg[k]; });
    return c;
  }
  function sendSlot(slot, m) { if (slot && slot.conn && slot.connected) { try { slot.conn.send(m); } catch (e) { } } }
  function pushCfg() { S.slots.forEach(function (s) { sendSlot(s, cfgMsg(s)); }); }
  function checkCfg() {
    var p = true; if (typeof cfg.playing === 'function') { try { p = !!cfg.playing(); } catch (e) { p = true; } } else if (cfg.playing != null) p = !!cfg.playing;
    playingNow = p;
    var j = JSON.stringify(cfgMsg(null)); if (j !== lastCfg) { lastCfg = j; pushCfg(); renderDock(); }
  }

  function onConn(c) {
    var slot = null;
    c.onData = function (m) {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'hello') {
        var token = String(m.id || '').slice(0, 40); if (!token) return;
        if (S.kicked.indexOf(token) >= 0 && !m.again) { try { c.send({ t: 'kick' }); } catch (e) { } return; }
        var ki = S.kicked.indexOf(token); if (ki >= 0) S.kicked.splice(ki, 1);
        var s = slotBy(token), rejoin = !!s;
        if (!s) {
          if (S.slots.length >= MAX) { var old = S.slots.filter(function (x) { return !x.connected; }).sort(function (a, b) { return a.awayAt - b.awayAt; })[0]; if (!old) { try { c.send({ t: 'full' }); } catch (e) { } return; } removeSlot(old, true); }
          s = { token: token, player: freeNumber(), name: '', conn: null, connected: false, pad: null, rel: {} }; S.slots.push(s);
        }
        if (s.conn && s.conn !== c) { var o = s.conn; o.onClose = o.onData = null; try { o.close(); } catch (e) { } }
        slot = s; s.conn = c; s.connected = true; s.lastSeen = now(); s.seq = null; s.name = cleanName(m.name, s.player);
        s.sync = { list: [], off: null, rtt: null };              // a new link (maybe a reloaded page): its clock starts over
        addPad(s); saveSession();
        try { c.send({ t: 'welcome', player: s.player }); c.send(cfgMsg(s)); } catch (e) { }
        [60, 250, 600, 1000].forEach(function (ms) { setTimeout(function () { if (s.conn === c && s.connected) ping(s); }, ms); });
        emit('join', { player: s.player, name: s.name, rejoin: rejoin }); emit('change'); render();
        return;
      }
      if (!slot || slot.conn !== c) return;
      if (m.t === 'away') { away(slot); return; }                // the phone says its page is closing or going to sleep
      slot.lastSeen = now();
      if (!slot.connected) back(slot);                           // it was only held up for a moment: same link, same player
      if (m.t === 'i') applyInput(slot, m);
      else if (m.t === 'ev') { var d = m.d && typeof m.d === 'object' ? m.d : {}, w = when(slot, m); d.player = slot.player; d.at = w.at; d.lag = w.lag; d.timed = w.timed; active(true); emit(String(m.n || 'event'), d); }
      else if (m.t === 'pong') pong(slot, m);
      else if (m.t === 'name') { slot.name = cleanName(m.name, slot.player); saveSession(); emit('change'); render(); }
      else if (m.t === 'bye') { removeSlot(slot); }
    };
    c.onClose = function () { if (slot && slot.conn === c) away(slot); };
  }
  function away(slot) {
    if (!slot.connected) return;
    slot.connected = false; slot.awayAt = now(); if (slot.pad) neutral(slot);
    emit('leave', { player: slot.player, name: slot.name }); emit('change'); render();
  }
  function back(slot) {
    if (slot.connected || S.slots.indexOf(slot) < 0) return;
    slot.connected = true; addPad(slot); sendSlot(slot, cfgMsg(slot));
    emit('join', { player: slot.player, name: slot.name, rejoin: true }); emit('change'); render();
  }
  function removeSlot(slot, quiet) {
    var i = S.slots.indexOf(slot); if (i < 0) return;
    if (slot.conn) { var c = slot.conn; c.onClose = c.onData = null; try { c.close(); } catch (e) { } }
    var was = slot.connected; slot.connected = false; dropPad(slot); S.slots.splice(i, 1); saveSession();
    if (was) emit('leave', { player: slot.player, name: slot.name });
    if (!quiet) { emit('change'); render(); }
  }
  function kick(slot) { S.kicked.push(slot.token); sendSlot(slot, { t: 'kick' }); var c = slot.conn; slot.conn = null; setTimeout(function () { if (c) { try { c.close(); } catch (e) { } } }, 300); removeSlot(slot); }
  function moveUp(slot) {
    var others = S.slots.filter(function (s) { return s.player < slot.player; }).sort(function (a, b) { return b.player - a.player; }), o = others[0], n = slot.player;
    if (o) { slot.player = o.player; o.player = n; } else if (n > 1) slot.player = n - 1; else return;
    [slot, o].forEach(function (s) { if (s && s.pad) { s.pad.player = s.player; s.pad.id = 'MackPad phone (player ' + s.player + ')'; } });
    sortPads(); saveSession(); pushCfg(); emit('change'); render();
  }
  setInterval(function () {
    if (!started) return;
    var t = now();
    S.slots.forEach(function (s) {
      if (s.connected && t - s.lastSeen > SILENT) away(s);         // a phone sends at least every 0.4 s, so this is a dropped phone
      if (!s.connected && s.pad && t - s.awayAt > GRACE) { dropPad(s); render(); }
    });
    if (t - lastPing < 1400) return; lastPing = t;
    S.slots.forEach(function (s) { if (s.connected) ping(s); });
  }, 500);
  setInterval(function () { if (started) checkCfg(); }, 200);

  /* ---------------------------------------------------------------- transports */
  function loadScript(file, cb) { var s = document.createElement('script'); s.src = BASE + file + '?v=' + VER; s.onload = function () { cb(true); }; s.onerror = function () { cb(false); }; document.head.appendChild(s); }
  function start() {
    if (started) return; started = true;
    if (!S.code) { S.code = newCode(); resuming = false; }
    if (S.local) return startLocal();
    if (navigator.onLine === false) { setStatus('offline'); return; }
    setStatus('connecting');
    if (window.Peer) openPeer(0); else loadScript('peerjs.min.js', function (ok) { if (!started) return; if (!ok || !window.Peer) { setStatus('error', 'The phone-controller files could not be loaded.'); return; } openPeer(0); });
  }
  function stopTransport() {
    if (peer) { var p = peer; peer = null; try { p.destroy(); } catch (e) { } }
    if (chan) { try { chan.postMessage({ to: '*', from: 'host', bye: 1 }); chan.close(); } catch (e) { } chan = null; }
  }
  function openPeer(tries) {
    var p; try { p = new window.Peer(PREFIX + S.code, { debug: 0 }); } catch (e) { setStatus('error', 'This browser cannot connect phone controllers.'); return; }
    peer = p;
    p.on('open', function () { if (peer !== p) return; resuming = true; saveSession(); setStatus('ready'); });
    p.on('connection', function (dc) {
      var c = { send: function (m) { if (dc.open) dc.send(m); }, close: function () { dc.close(); }, onData: null, onClose: null };
      var gone = function () { if (c.onClose) c.onClose(); };
      if (peer === p) onConn(c);
      dc.on('data', function (d) { if (c.onData) c.onData(d); });
      dc.on('close', gone); dc.on('error', gone);
    });
    p.on('error', function (e) {
      if (peer !== p) return; var t = e && e.type;
      if (t === 'peer-unavailable') return;
      if (t === 'unavailable-id') {                             // code in use: our own last page may still be letting go of it
        peer = null; try { p.destroy(); } catch (er) { }
        if (resuming && tries < 6) setTimeout(function () { if (started && !peer) openPeer(tries + 1); }, 900);
        else { S.code = newCode(); resuming = false; S.slots.slice().forEach(function (s) { removeSlot(s, true); }); openPeer(0); }
        return;
      }
      if (t === 'browser-incompatible') { setStatus('error', 'This browser cannot connect phone controllers.'); return; }
      if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed') {
        setStatus('error', 'Could not reach the connection service. Phone controllers need the internet. Trying again...');
        peer = null; try { p.destroy(); } catch (er) { }
        setTimeout(function () { if (started && !peer && status === 'error') { resuming = true; openPeer(0); } }, 6000);
      }
    });
    p.on('disconnected', function () { if (peer === p && !p.destroyed) setTimeout(function () { if (peer === p && !p.destroyed && p.disconnected) { try { p.reconnect(); } catch (e) { } } }, 1500); });
  }
  function startLocal() {
    if (!window.BroadcastChannel) { setStatus('error', 'This browser cannot do the same-browser test mode.'); return; }
    var ch = chan = new BroadcastChannel(PREFIX + S.code), conns = {};
    ch.onmessage = function (ev) {
      var m = ev.data; if (!m || m.to !== 'host') return; var c = conns[m.from];
      if (m.hello) { if (c) { var o = c; delete conns[m.from]; if (o.onClose) o.onClose(); } c = conns[m.from] = mk(m.from); onConn(c); ch.postMessage({ to: m.from, from: 'host', open: 1 }); return; }
      if (!c) return;
      if (m.bye) { delete conns[m.from]; if (c.onClose) c.onClose(); }
      else if (c.onData) c.onData(m.d);
    };
    function mk(id) { return { send: function (d) { if (chan === ch) ch.postMessage({ to: id, from: 'host', d: d }); }, close: function () { if (chan === ch) ch.postMessage({ to: id, from: 'host', bye: 1 }); delete conns[id]; }, onData: null, onClose: null }; }
    ch.postMessage({ to: '*', from: 'host', up: 1 });
    saveSession(); setStatus('ready');
  }
  window.addEventListener('pagehide', function () { saveSession(); stopTransport(); });
  window.addEventListener('online', function () { if (started && status === 'offline') { started = false; start(); } });
  /* the page came back out of the browser's back/forward cache (Back from a game): pagehide closed the link, so open it again with the same code */
  window.addEventListener('pageshow', function (e) { if (e.persisted && started && !peer && !chan && S.code) { started = false; resuming = true; start(); } });
  function turnOff() { S.slots.slice().forEach(function (s) { sendSlot(s, { t: 'kick', off: 1 }); removeSlot(s, true); }); stopTransport(); started = false; S.code = null; S.kicked = []; saveSession(); setStatus('off'); emit('change'); }
  function freshCode() { S.slots.slice().forEach(function (s) { sendSlot(s, { t: 'kick', off: 1 }); removeSlot(s, true); }); stopTransport(); started = false; S.code = null; S.kicked = []; resuming = false; start(); emit('change'); }

  /* ---------------------------------------------------------------- the panel and the little corner badge */
  var hostEl = null, sh = null, veil = null, dock = null, qrFor = '', focusI = 0, navPrev = {}, navT = 0, navRaf = 0, lastFocus = null;
  var CSS = ':host{all:initial}' +
    '*{box-sizing:border-box}' +
    '.dock{position:fixed;z-index:2147483000;display:flex;gap:6px;align-items:center;flex-wrap:wrap;max-width:60vw;font:700 13px/1 "Trebuchet MS","Segoe UI",system-ui,sans-serif;pointer-events:none}' +
    '.dock.tr{top:max(8px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));justify-content:flex-end}.dock.tl{top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left))}' +
    '.dock.br{bottom:max(8px,env(safe-area-inset-bottom));right:max(8px,env(safe-area-inset-right));justify-content:flex-end}.dock.bl{bottom:max(8px,env(safe-area-inset-bottom));left:max(8px,env(safe-area-inset-left))}' +
    '.dock.tc{top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);justify-content:center}.dock.bc{bottom:max(8px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);justify-content:center}' +
    '.chip,.launch{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:999px;background:#05060fd9;color:#eef2ff;border:2px solid var(--c,#3fb8ff);white-space:nowrap;cursor:pointer;pointer-events:auto;font:inherit}' +
    '.chip.away{opacity:.45;border-style:dashed}.dock.play .chip{pointer-events:none;opacity:.8;padding:3px 7px;font-size:11px}.dock.play .chip.away{opacity:.35}.dock.play .launch{display:none}' +
    '.launch{border-color:#ffd23f;color:#ffd23f;padding:7px 12px}.launch:hover,.launch:focus-visible{background:#1b2146;outline:none}' +
    '.ic{display:none;width:26px;height:26px;margin:-6px 0 -6px -4px;object-fit:contain}.ic.ok{display:inline-block}.ic.ok+.ph{display:none}h2 .ic{width:1.5em;height:1.5em;margin:-.3em .3em -.35em 0;vertical-align:middle}' +
    '.bd{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:26px;height:26px;margin:-5px 0 -5px -5px;border-radius:50%;background:var(--c);color:#141a3c;font:400 11px/1 Impact,Haettenschweiler,"Arial Narrow Bold",sans-serif}.bd img{position:absolute;inset:0;width:100%;height:100%;display:none}.bd.ok{background:none}.bd.ok img{display:block}.bd b{position:relative;font-weight:400;color:#0b0f2a;text-shadow:0 0 3px #fff,0 0 2px #fff}' +
    '.dock.play .bd{width:20px;height:20px;margin:-4px 0 -4px -4px;font-size:9px}.list .bd{width:40px;height:40px;margin:-3px 0;font-size:16px}' +
    '.guy{display:none;flex:0 0 auto;align-self:flex-end;width:74px;height:137px;object-fit:contain}.guy.ok{display:block}' +
    '.ph{display:inline-block;width:9px;height:14px;border:2px solid currentColor;border-radius:3px;position:relative}.ph:after{content:"";position:absolute;left:50%;bottom:0;width:3px;height:1.5px;margin-left:-1.5px;background:currentColor}' +
    '.veil{position:fixed;inset:0;z-index:2147483600;display:none;align-items:center;justify-content:center;padding:12px;background:#03040bd0;font:16px/1.35 "Trebuchet MS","Segoe UI",system-ui,sans-serif;color:#eef2ff}' +
    '.veil.on{display:flex}' +
    '.card{width:min(680px,100%);max-height:100%;overflow:auto;background:#12162a;border:3px solid #3fb8ff;border-radius:18px;box-shadow:0 0 0 3px #05060f,0 0 40px #3fb8ff66;padding:16px 18px}' +
    'h2{margin:0 0 10px;font:400 clamp(20px,4vw,28px)/1.1 Impact,Haettenschweiler,"Arial Narrow Bold",sans-serif;letter-spacing:.04em;color:#ffd23f;text-transform:uppercase}' +
    '.cols{display:flex;gap:16px;align-items:center;flex-wrap:wrap;justify-content:center}' +
    '.qr{flex:0 0 auto;width:168px;height:168px;background:#fff;border-radius:10px;padding:6px;display:flex;align-items:center;justify-content:center;color:#12162a;font-size:13px;text-align:center}.qr canvas{width:100%;height:100%;image-rendering:pixelated}' +
    '.how{flex:1 1 240px;min-width:0}.how p{margin:0 0 6px}.url{color:#3fb8ff;font-weight:700;word-break:break-all;font-size:14px}' +
    '.code{display:flex;gap:8px;margin:6px 0 8px}.code b{display:flex;align-items:center;justify-content:center;width:1.25em;height:1.45em;border-radius:10px;background:#05060f;border:2px solid #ffd23f;color:#ffd23f;font:400 clamp(34px,8vw,50px)/1 Impact,Haettenschweiler,"Arial Narrow Bold",sans-serif}' +
    '.st{margin:0;color:#aeb8d6;font-size:14px;min-height:1.3em}.st.bad{color:#ffb0a8}' +
    '.list{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}' +
    '.list li{display:flex;align-items:center;gap:8px;background:#05060f;border-radius:12px;padding:6px 8px;border-left:6px solid var(--c)}' +
    '.list .n{font:400 20px/1 Impact,Haettenschweiler,sans-serif;color:var(--c);width:2em}.list .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}.list .aw{color:#aeb8d6;font-size:13px;font-weight:400}' +
    '.none{margin:12px 0 0;color:#aeb8d6;font-size:14px}' +
    'button.b{font:700 15px/1 "Trebuchet MS","Segoe UI",system-ui,sans-serif;padding:9px 14px;border-radius:10px;border:2px solid #3fb8ff;background:#0d1226;color:#eef2ff;cursor:pointer}' +
    'button.b.sm{padding:6px 9px;font-size:13px}button.b.go{border-color:#ffd23f;color:#05060f;background:#ffd23f}' +
    'button.b:focus,button.b.f{outline:4px solid #ffd23f;outline-offset:2px}button.b.go:focus{outline-color:#fff}' +
    '.row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px}.row .sp{flex:1}' +
    '@media (max-width:560px){.guy.ok{display:none}}' +
    '@media (max-height:520px){.guy{width:60px;height:111px}.qr{width:128px;height:128px}.card{padding:10px 14px}.list{margin-top:8px}.row{margin-top:8px}}';
  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; }
  /* pictures from pad/art: shown only once loaded, so the plain look stays if one is missing */
  var artOk = {};
  function pic(name, cls, parent, first) {
    var i = document.createElement('img'); i.className = cls + (artOk[name] ? ' ok' : ''); i.alt = ''; i.decoding = 'async'; i.draggable = false;
    i.onload = function () { artOk[name] = 1; i.classList.add('ok'); if (i.parentNode && i.parentNode.classList.contains('bd')) i.parentNode.classList.add('ok'); };
    i.onerror = function () { if (i.parentNode) i.parentNode.removeChild(i); };
    i.src = BASE + 'art/' + name + '.webp?v=' + VER;
    if (first && parent.firstChild) parent.insertBefore(i, parent.firstChild); else parent.appendChild(i); return i;
  }
  var BADGE = ['cyan', 'pink', 'lime', 'gold', 'cyan', 'gold', 'lime', 'pink'], BADGE_HUE = [0, 0, 0, 0, 75, -15, 45, 30];
  function medal(player, parent, text) {
    var k = (player - 1) % 8, b = el('span', 'bd' + (artOk['badge-' + BADGE[k]] ? ' ok' : ''), null, parent), im = pic('badge-' + BADGE[k], '', b);
    if (BADGE_HUE[k]) im.style.filter = 'hue-rotate(' + BADGE_HUE[k] + 'deg)'; el('b', '', text || String(player), b); return b;
  }
  function build() {
    if (hostEl) return;
    hostEl = document.createElement('div'); hostEl.id = 'mackpad-host'; hostEl.style.cssText = 'position:static;display:block;width:0;height:0';
    sh = hostEl.attachShadow ? hostEl.attachShadow({ mode: 'open' }) : hostEl;
    el('style', '', CSS, sh);
    dock = el('div', 'dock', null, sh); veil = el('div', 'veil', null, sh);
    veil.setAttribute('role', 'dialog'); veil.setAttribute('aria-modal', 'true'); veil.setAttribute('aria-label', 'Phone controllers');
    veil.addEventListener('pointerdown', function (e) { if (e.target === veil) MackPad.close(); });
    ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'touchmove', 'dblclick', 'contextmenu', 'wheel'].forEach(function (n) { hostEl.addEventListener(n, function (e) { e.stopPropagation(); }); });
    (document.body || root).appendChild(hostEl);
  }
  function padUrl() { var here = /^https?:/.test(location.protocol) && !/^(localhost|127\.|\[::1\])/.test(location.hostname); return (here || S.local) && /^https?:/.test(BASE) ? BASE : PUBLIC; }
  function drawQR(box, text) {
    if (!window.qrcode) return false;
    try {
      var q = window.qrcode(0, 'M'); q.addData(text); q.make();
      var n = q.getModuleCount(), quiet = 3, px = 6, cv = document.createElement('canvas'), g; cv.width = cv.height = (n + quiet * 2) * px; g = cv.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#05060f';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + quiet) * px, (r + quiet) * px, px, px);
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'QR code that opens the controller page on a phone'); box.textContent = ''; box.appendChild(cv); return true;
    } catch (e) { return false; }
  }
  function render() { renderDock(); if (panelOpen) renderPanel(); }
  function renderDock() {
    if (!document.body && !hostEl) return; build();
    dock.className = 'dock ' + cfg.corner + (playingNow && typeof cfg.playing === 'function' ? ' play' : ''); dock.textContent = '';
    var list = S.slots.slice().sort(function (a, b) { return a.player - b.player; });
    list.forEach(function (s) { var c = el('button', 'chip' + (s.connected ? '' : ' away'), null, dock); c.type = 'button'; c.tabIndex = -1; c.style.setProperty('--c', COLORS[(s.player - 1) % COLORS.length]); medal(s.player, c); el('span', '', s.name + (s.connected ? '' : ' (away)'), c); c.setAttribute('aria-label', 'Player ' + s.player + ': ' + s.name + (s.connected ? '' : ' (away)')); c.title = 'Phone controllers'; c.onclick = MackPad.open; });
    if (!list.length && cfg.launcher) { var b = el('button', 'launch', null, dock); b.type = 'button'; b.tabIndex = -1; pic('icon', 'ic', b); el('i', 'ph', null, b); el('span', '', 'Phone controller', b); b.title = 'Use a phone as a controller (' + cfg.hotkey + ')'; b.onclick = MackPad.open; }
  }
  function renderPanel() {
    var keep = focusKey(); veil.textContent = '';
    var card = el('div', 'card', null, veil); pic('icon', 'ic', el('h2', '', 'Use a phone as a controller', card), true);
    var cols = el('div', 'cols', null, card), qr = el('div', 'qr', null, cols), how = el('div', 'how', null, cols), url = padUrl(), shown = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    var ok = status === 'ready';
    if (S.code) {
      var full = url + '?c=' + S.code + (S.local ? '&padlocal=1' : '') + (cfg.brand ? '&b=' + encodeURIComponent(cfg.brand) : '');
      if (!drawQR(qr, full)) { qr.textContent = 'Getting the picture ready...'; if (!window.qrcode && !build.q) { build.q = 1; loadScript('qrcode.js', function () { if (panelOpen) renderPanel(); }); } }
      var p1 = el('p', '', '1. Point your phone camera at the square, or open ', how); el('span', 'url', shown, p1);
      el('p', '', '2. Type this code on the phone:', how);
      var code = el('div', 'code', null, how); code.setAttribute('aria-label', 'Code ' + S.code.split('').join(' ')); S.code.split('').forEach(function (ch) { el('b', '', ch, code); });
      if (!cfg.brand) pic('courtnee-point', 'guy', cols);
    } else { qr.textContent = 'No code yet'; }
    var st = el('p', 'st' + (status === 'error' || status === 'offline' ? ' bad' : ''), status === 'ready' ? (S.local ? 'Test mode: open the controller page in another tab of this browser.' : 'Ready. Up to ' + MAX + ' phones can join.') : status === 'connecting' ? 'Getting the code ready...' : status === 'offline' ? 'Phone controllers need the internet, and this device is offline. Everything else still works.' : status === 'error' ? statusMsg : 'Phone controllers are off.', how);
    st.setAttribute('aria-live', 'polite');
    var list = S.slots.slice().sort(function (a, b) { return a.player - b.player; });
    if (list.length) {
      var ul = el('ul', 'list', null, card);
      list.forEach(function (s) {
        var li = el('li', '', null, ul); li.style.setProperty('--c', COLORS[(s.player - 1) % COLORS.length]);
        medal(s.player, li, 'P' + s.player); var nm = el('span', 'nm', s.name + ' ', li); if (!s.connected) el('span', 'aw', '(away, will rejoin by itself)', nm);
        if (s.player > 1) { var up = el('button', 'b sm', 'Move up', li); up.type = 'button'; up.dataset.k = 'up' + s.token; up.setAttribute('aria-label', 'Move ' + s.name + ' up to player ' + (s.player - 1)); up.onclick = function () { moveUp(s); }; }
        var rm = el('button', 'b sm', 'Remove', li); rm.type = 'button'; rm.dataset.k = 'rm' + s.token; rm.setAttribute('aria-label', 'Remove ' + s.name); rm.onclick = function () { kick(s); };
      });
    } else if (ok) el('p', 'none', 'No phones yet. When one joins it shows up here and works like a game controller.', card);
    var row = el('div', 'row', null, card);
    if (S.code) { var nc = el('button', 'b sm', 'New code', row); nc.type = 'button'; nc.dataset.k = 'new'; nc.onclick = freshCode; var off = el('button', 'b sm', 'Turn off', row); off.type = 'button'; off.dataset.k = 'off'; off.onclick = turnOff; }
    else { var on = el('button', 'b sm', 'Turn on', row); on.type = 'button'; on.dataset.k = 'on'; on.onclick = function () { start(); render(); }; }
    el('span', 'sp', null, row);
    var done = el('button', 'b go', 'Done', row); done.type = 'button'; done.dataset.k = 'done'; done.onclick = MackPad.close;
    var items = focusables(), i, fi = items.length - 1; for (i = 0; i < items.length; i++) if (items[i].dataset.k === keep) fi = i;
    focusI = fi; if (items[fi]) items[fi].focus();
  }
  function focusables() { return veil ? Array.prototype.slice.call(veil.querySelectorAll('button')) : []; }
  function focusKey() { var a = sh && sh.activeElement; return a && a.dataset ? a.dataset.k : 'done'; }
  function moveFocus(d) { var it = focusables(); if (!it.length) return; var a = sh.activeElement, i = it.indexOf(a); if (i < 0) i = focusI; i = (i + d + it.length) % it.length; focusI = i; it[i].focus(); }
  function pressFocus() { var it = focusables(), a = sh.activeElement, i = it.indexOf(a); if (i < 0) i = focusI; if (it[i]) it[i].click(); }
  function navLoop() {
    if (!panelOpen) { navRaf = 0; return; }
    navRaf = requestAnimationFrame(navLoop);
    var list = realPads().concat(vpads), h = {}, t = now();
    list.forEach(function (p) {
      if (!p || !p.buttons) return; var B = function (i) { return !!(p.buttons[i] && p.buttons[i].pressed); }, ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (B(12) || ay < -0.6 || B(14) || ax < -0.6) h.prev = 1; if (B(13) || ay > 0.6 || B(15) || ax > 0.6) h.next = 1; if (B(0)) h.ok = 1; if (B(1) || B(8)) h.back = 1;
    });
    if (navPrev.wait) { if (!h.ok && !h.back) navPrev = {}; else return; }            // ignore the press that opened the panel
    ['prev', 'next'].forEach(function (k) { if (h[k] && (!navPrev[k] || t > navT)) { moveFocus(k === 'prev' ? -1 : 1); navT = t + (navPrev[k] ? 150 : 380); } });
    if (h.ok && !navPrev.ok) pressFocus();
    if (h.back && !navPrev.back) MackPad.close();
    navPrev = h;
  }
  window.addEventListener('keydown', function (e) {
    if (e.code === cfg.hotkey && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); MackPad.toggle(); return; }
    if (!panelOpen) return;
    var k = e.code; e.stopImmediatePropagation();
    if (k === 'Escape' || k === 'Backspace') { e.preventDefault(); MackPad.close(); }
    else if (k === 'ArrowUp' || k === 'ArrowLeft' || (k === 'Tab' && e.shiftKey)) { e.preventDefault(); moveFocus(-1); }
    else if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'Tab') { e.preventDefault(); moveFocus(1); }
    else if (k === 'Enter' || k === 'NumpadEnter' || k === 'Space') { e.preventDefault(); if (!e.repeat) pressFocus(); }
  }, true);
  window.addEventListener('keyup', function (e) { if (panelOpen) e.stopImmediatePropagation(); }, true);

  /* ---------------------------------------------------------------- what games can call */
  function target(player, fn) { if (!player) S.slots.forEach(fn); else { var s = slotOf(player); if (s) fn(s); } }
  var MackPad = window.MackPad = {
    version: VER, active: false,
    init: function (o) { MackPad.set(o); return MackPad; },
    set: function (o) { if (o) for (var k in o) cfg[k] = o[k]; if (started) checkCfg(); renderDock(); return MackPad; },
    open: function () {
      build(); if (panelOpen) return; lastFocus = document.activeElement; panelOpen = true; navPrev = { wait: 1 }; veil.classList.add('on');
      if (!window.qrcode && !build.q) { build.q = 1; loadScript('qrcode.js', function () { if (panelOpen) renderPanel(); }); }
      if (!started) start();
      renderPanel(); if (!navRaf) navLoop(); emit('open');
    },
    close: function () { if (!panelOpen) return; panelOpen = false; mute = true; veil.classList.remove('on'); veil.textContent = ''; try { if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); } catch (e) { } emit('close'); },
    toggle: function () { if (panelOpen) MackPad.close(); else MackPad.open(); },
    isOpen: function () { return panelOpen; },
    on: function (name, fn) { (listeners[name] = listeners[name] || []).push(fn); return MackPad; },
    off: function (name, fn) { var l = listeners[name] || [], i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); return MackPad; },
    players: function () { return S.slots.slice().sort(function (a, b) { return a.player - b.player; }).map(function (s) { return { player: s.player, name: s.name, connected: s.connected, color: COLORS[(s.player - 1) % COLORS.length], pad: s.pad }; }); },
    count: function () { var n = 0; S.slots.forEach(function (s) { if (s.connected) n++; }); return n; },
    code: function () { return S.code; },
    /* how far away a phone is: {rtt, offset} in ms from the last ping answers, or null (no answer yet, or an older controller page) */
    lag: function (player) { var s = slotOf(player); return s && s.sync && s.sync.off != null ? { rtt: Math.round(s.sync.rtt * 10) / 10, offset: s.sync.off } : null; },
    status: function () { return status; },
    pads: function () { return vpads.slice(); },
    /* the pad (real or phone) that was used most recently: handy for games that read just one controller */
    lastPad: function () {
      var l = getGamepads(), first = null, found = null, i, j, p, hot;
      for (i = 0; i < l.length; i++) { p = l[i]; if (!p || p.connected === false || !p.buttons) continue; if (!first) first = p; hot = false; for (j = 0; j < p.buttons.length; j++) if (p.buttons[j] && p.buttons[j].pressed) hot = true; for (j = 0; j < p.axes.length; j++) if (Math.abs(p.axes[j]) > 0.4) hot = true; if (hot && (!found || padKey(found) !== lastId)) { found = p; } }
      if (found) lastId = padKey(found); else for (i = 0; i < l.length; i++) if (l[i] && l[i].buttons && padKey(l[i]) === lastId) found = l[i];
      return found || first;
    },
    send: function (player, d) { target(player, function (s) { sendSlot(s, { t: 'fb', d: d }); }); },
    rumble: function (player, ms) { target(player, function (s) { sendSlot(s, { t: 'fb', d: { rumble: ms == null ? 80 : ms } }); }); },
    start: function () { start(); },
    stop: turnOff
  };
  var lastId = null; function padKey(p) { return p.mackpad ? 'v' + p.player : 'r' + p.index; }

  /* a session carried over from the page before (library -> game, game -> game): take up the same code again */
  var old = loadSession();
  function boot() {
    build(); renderDock();
    if (old) {
      S.code = old.code; S.local = !!old.local || LOCAL; S.kicked = old.kicked || []; resuming = true;
      (old.slots || []).forEach(function (o) { if (o && o.token && S.slots.length < MAX) S.slots.push({ token: String(o.token), name: cleanName(o.name, o.player), player: o.player | 0 || freeNumber(), conn: null, connected: false, awayAt: now() - GRACE, pad: null, rel: {} }); });
      start();
    }
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();

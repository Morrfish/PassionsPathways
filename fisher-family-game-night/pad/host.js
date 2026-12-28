// Fisher Family Game Night: phones as game controllers.
// Put this script first on a page. Each phone that joins the room shows up to the page as one more
// standard gamepad in navigator.getGamepads(), so anything a real controller can do, a phone can do.
(function () {
  'use strict';
  if (window.FFGNPad) return;
  var RELAY = 'wss://ffgn-pad.macknmorris.workers.dev/room/';
  var here = document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/host\.js.*$/, '') : 'pad/';
  var JOIN = here + '';
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };
  var ON_FOR = 12 * 3600 * 1000;

  // ---------- virtual gamepads ----------
  var pads = {}, slots = {}, real = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : function () { return []; };
  function blank(id, name) {
    var b = []; for (var i = 0; i < 17; i++) b.push({ pressed: false, touched: false, value: 0 });
    return { id: 'Phone controller ' + id + (name ? ' ' + name : '') + ' (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: performance.now(), axes: [0, 0, 0, 0], buttons: b, vibrationActuator: null, hapticActuators: [], phone: id };
  }
  function list() {
    var out = Array.prototype.slice.call(real() || []), ids = Object.keys(pads).map(Number).sort(function (a, b) { return a - b; });
    ids.forEach(function (id) {
      var s = slots[id];
      if (s === undefined || out[s]) { s = 0; while (out[s] || Object.keys(slots).some(function (k) { return +k !== id && slots[k] === s && pads[k]; })) s++; slots[id] = s; }
      while (out.length <= s) out.push(null);
      pads[id].index = s; out[s] = pads[id];
    });
    return out;
  }
  // One-player pages ask for data-merge: every phone (and any real controller) then drives the same single
  // controller, so whoever is holding a phone can play or work the menus.
  var MERGE = !!(document.currentScript && document.currentScript.hasAttribute('data-merge')), merged = null;
  function one() {
    var all = list().filter(function (g) { return g && g.connected !== false && g.buttons; });
    if (!Object.keys(pads).length) return list();
    if (!merged) { merged = blank(0, ''); merged.id = 'Phone controllers (STANDARD GAMEPAD)'; }
    var i, j, t = 0;
    for (i = 0; i < 17; i++) { var on = false, val = 0; for (j = 0; j < all.length; j++) { var b = all[j].buttons[i]; if (b && (b.pressed || b.value > 0.4)) { on = true; val = Math.max(val, b.value || 1); } } var m = merged.buttons[i]; m.pressed = on; m.touched = on; m.value = on ? val : 0; }
    for (i = 0; i < 4; i++) { var a = 0; for (j = 0; j < all.length; j++) { var v = all[j].axes[i] || 0; if (Math.abs(v) > Math.abs(a)) a = v; } merged.axes[i] = a; }
    for (j = 0; j < all.length; j++) t = Math.max(t, all[j].timestamp || 0);
    merged.timestamp = t; return [merged];
  }
  navigator.getGamepads = MERGE ? one : list;
  function fire(type, pad) { try { var e = new Event(type); Object.defineProperty(e, 'gamepad', { value: pad }); window.dispatchEvent(e); } catch (x) {} }
  function seat(id) { var l = list(), n = 0; if (!pads[id]) return 0; for (var i = 0; i <= pads[id].index; i++) if (l[i] && l[i].connected !== false) n++; return n; }

  // ---------- the room ----------
  var ws = null, code = LS.get('ffgn-pad-room'), retry = 0, timer = 0, beat = 0, want = false, state = 'off';
  function newCode() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ', c = ''; for (var i = 0; i < 4; i++) c += a[Math.floor(Math.random() * a.length)]; return c; }
  function isOn() { var t = +LS.get('ffgn-pad-on') || 0; return Date.now() - t < ON_FOR; }
  function setState(s) { state = s; paint(); }
  function connect() {
    if (!want || ws) return;
    if (!code) { code = newCode(); LS.set('ffgn-pad-room', code); }
    setState('connecting');
    var s; try { s = new WebSocket(RELAY + code + '?role=host'); } catch (e) { again(); return; }
    ws = s;
    s.onopen = function () { retry = 0; setState('on'); LS.set('ffgn-pad-on', String(Date.now())); clearInterval(beat); beat = setInterval(function () { try { s.send('p'); } catch (e) {} }, 25000); };
    s.onmessage = function (ev) { handle(String(ev.data)); };
    s.onclose = function (ev) { if (ws !== s) return; ws = null; clearInterval(beat); dropAll(); if (ev.code === 4001) { want = false; setState('taken'); } else again(); };
    s.onerror = function () {};
  }
  function again() { if (!want) return; setState('connecting'); clearTimeout(timer); timer = setTimeout(connect, Math.min(8000, 600 * Math.pow(1.7, retry++))); }
  function dropAll() { Object.keys(pads).forEach(function (id) { var p = pads[id]; delete pads[id]; fire('gamepaddisconnected', p); }); paint(); }
  function tell(id, o) { if (ws && ws.readyState === 1) try { ws.send(id + '|' + JSON.stringify(o)); } catch (e) {} }
  function seats() { Object.keys(pads).forEach(function (id) { tell(id, { t: 'seat', n: seat(+id), title: document.title }); }); }
  function handle(m) {
    if (m === 'p') return;
    if (m[0] === '{') {
      var o; try { o = JSON.parse(m); } catch (e) { return; }
      if (o.t === 'join') { if (!pads[o.id]) { pads[o.id] = blank(o.id, o.n); fire('gamepadconnected', pads[o.id]); toast('Phone ' + seat(o.id) + ' joined'); } seats(); paint(); }
      else if (o.t === 'leave') { var p = pads[o.id]; if (p) { delete pads[o.id]; fire('gamepaddisconnected', p); toast('A phone left'); seats(); paint(); } }
      return;
    }
    // "<id>|<buttons as a number>,<lx>,<ly>,<rx>,<ry>"   sticks are -100..100
    var k = m.indexOf('|'); if (k < 1) return; var pad = pads[+m.slice(0, k)]; if (!pad) return;
    var v = m.slice(k + 1).split(','), bits = +v[0] || 0;
    // While the phone panel is showing, phones do not reach the game underneath: A, B or Start on any phone
    // closes the panel, and that phone's buttons stay ignored until they are let go.
    if (panel && panel.classList.contains('open')) { pad.hold = 1; if (bits & 0x203) close(); bits = 0; v = [0, 0, 0, 0, 0]; }
    else if (pad.hold) { if (bits) { bits = 0; v = [0, 0, 0, 0, 0]; } else pad.hold = 0; }
    for (var i = 0; i < 17; i++) { var on = !!(bits & (1 << i)), b = pad.buttons[i]; b.pressed = on; b.touched = on; b.value = on ? 1 : 0; }
    for (i = 0; i < 4; i++) { var a = (+v[i + 1] || 0) / 100; pad.axes[i] = a > 1 ? 1 : a < -1 ? -1 : a; }
    pad.timestamp = performance.now();
  }
  function start() { want = true; LS.set('ffgn-pad-on', String(Date.now())); connect(); }
  function stop() { want = false; LS.del('ffgn-pad-on'); clearTimeout(timer); var s = ws; ws = null; if (s) try { s.close(1000); } catch (e) {} dropAll(); setState('off'); }
  function fresh() { stop(); code = newCode(); LS.set('ffgn-pad-room', code); start(); }

  // ---------- the little panel ----------
  var tab, panel, toastEl, toastT = 0;
  var CSS = '#ffgnPadTab{position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:2147483000;width:26px;height:54px;border:2px solid #fff;border-left:0;border-radius:0 12px 12px 0;background:#ba0c2f;color:#fff;font:700 15px/1 system-ui,sans-serif;padding:0;cursor:pointer;opacity:.55;box-shadow:0 2px 8px rgba(0,0,0,.4)}' +
    '#ffgnPadTab:hover,#ffgnPadTab:focus-visible,#ffgnPadTab.live{opacity:1}#ffgnPadTab b{display:block;font-size:11px;margin-top:3px}' +
    '#ffgnPadTab svg{width:14px;height:22px;display:block;margin:0 auto}' +
    '#ffgnPad{position:fixed;inset:0;z-index:2147483001;background:rgba(10,10,14,.78);display:none;align-items:center;justify-content:center;font:16px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;color:#1c1c22}' +
    '#ffgnPad.open{display:flex}#ffgnPad .box{background:#fff;border-radius:18px;border:4px solid #ba0c2f;max-width:min(560px,94vw);max-height:94vh;overflow:auto;padding:16px 18px;box-shadow:0 12px 40px rgba(0,0,0,.5);text-align:center}' +
    '#ffgnPad h2{margin:0 0 4px;font-size:22px;color:#ba0c2f}#ffgnPad p{margin:6px 0}#ffgnPad .row{display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap;margin:8px 0}' +
    '#ffgnPad .code{font:800 44px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;color:#1c1c22;background:#f1f2f4;border-radius:12px;padding:10px 6px 10px 14px;display:inline-block}' +
    '#ffgnPad .qr{width:150px;height:150px;image-rendering:pixelated;border:6px solid #fff;outline:2px solid #d5d8dc;border-radius:6px}' +
    '#ffgnPad .url{font-size:13px;word-break:break-all;color:#555}#ffgnPad .who{font-weight:700;color:#0a7a3a;min-height:1.4em}' +
    '#ffgnPad button{font:700 16px system-ui,sans-serif;border:0;border-radius:12px;padding:10px 16px;margin:4px;cursor:pointer;background:#e6e8eb;color:#1c1c22}#ffgnPad button.go{background:#ba0c2f;color:#fff}' +
    '#ffgnPad button:focus-visible,#ffgnPadTab:focus-visible{outline:3px solid #f2c400;outline-offset:2px}' +
    '#ffgnPadToast{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483002;background:#1c1c22;color:#fff;font:700 15px system-ui,sans-serif;padding:8px 14px;border-radius:999px;border:2px solid #f2c400;pointer-events:none;opacity:0;transition:opacity .25s}#ffgnPadToast.show{opacity:1}';
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function qrSrc(text) { try { var q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createDataURL(6, 0); } catch (e) { return ''; } }
  function needQR(cb) { if (window.qrcode) return cb(); var s = el('script', { src: here + 'qrcode.js' }); s.onload = cb; s.onerror = cb; document.head.appendChild(s); }
  function build() {
    if (tab || !document.body) return;
    document.head.appendChild(el('style', {}, CSS));
    tab = el('button', { id: 'ffgnPadTab', type: 'button', 'aria-label': 'Phone controllers', title: 'Use phones as controllers' }, '<svg viewBox="0 0 14 22" aria-hidden="true"><rect x="1" y="1" width="12" height="20" rx="2.5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="7" cy="17.5" r="1.3" fill="#fff"/></svg><b></b>');
    tab.addEventListener('click', function (e) { e.stopPropagation(); open(); });
    panel = el('div', { id: 'ffgnPad', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Phone controllers' });
    panel.addEventListener('click', function (e) { if (e.target === panel) close(); });
    ['keydown', 'keyup', 'keypress', 'pointerdown', 'mousedown', 'touchstart'].forEach(function (t) { panel.addEventListener(t, function (e) { if (t === 'keydown' && e.key === 'Escape') close(); e.stopPropagation(); }); });
    toastEl = el('div', { id: 'ffgnPadToast', role: 'status' });
    document.body.appendChild(tab); document.body.appendChild(panel); document.body.appendChild(toastEl);
    paint();
  }
  function toast(t) { if (!toastEl) return; toastEl.textContent = t; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2200); }
  function open() { if (!want) start(); needQR(function () { panel.classList.add('open'); paint(true); var b = panel.querySelector('button.go'); if (b) b.focus(); }); }
  function close() { panel.classList.remove('open'); if (tab) tab.focus(); }
  function paint(force) {
    if (!tab) return;
    var n = Object.keys(pads).length; tab.classList.toggle('live', state === 'on'); tab.querySelector('b').textContent = n ? String(n) : '';
    if (!panel.classList.contains('open')) return;
    var url = JOIN + '?r=' + code, short = url.replace(/^https?:\/\//, '').replace(/\?r=.*/, '');
    var who = n ? n + (n === 1 ? ' phone is' : ' phones are') + ' connected' : (state === 'on' ? 'Waiting for a phone\u2026' : state === 'taken' ? 'Another screen is using this room.' : 'Connecting\u2026');
    if (force || panel.getAttribute('data-code') !== code + state) {
      panel.setAttribute('data-code', code + state);
      panel.innerHTML = '<div class="box"><h2>Phones as controllers</h2>' +
        (state === 'off' ? '<p>Phone controllers are off.</p><p><button class="go" data-a="start">Turn on</button><button data-a="close">Close</button></p>' :
          '<p>On each phone, point the camera at this square, or go to <span class="url">' + short + '</span> and type the code.</p>' +
          '<div class="row"><img class="qr" alt="QR code to join" src="' + qrSrc(url) + '"><div><div class="code">' + code + '</div></div></div>' +
          '<p class="who"></p><p>Press A on a phone when you are ready. Up to 8 phones. Each phone is one more controller, so two or more people can play the games that have more than one player.</p>' +
          '<p><button class="go" data-a="close">Done</button><button data-a="fresh">New code</button><button data-a="stop">Turn off</button></p>') + '</div>';
      panel.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-a'); if (a === 'close') close(); else if (a === 'fresh') { fresh(); paint(true); } else if (a === 'stop') { stop(); paint(true); } else if (a === 'start') { start(); paint(true); } }); });
    }
    var w = panel.querySelector('.who'); if (w) w.textContent = who;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  if (isOn() && code) { want = true; connect(); }
  window.addEventListener('pageshow', function (e) { if (e.persisted && want && !ws) connect(); });
  setInterval(seats, 4000);

  window.FFGNPad = { open: function () { build(); open(); }, close: close, start: start, stop: stop, code: function () { return code; }, count: function () { return Object.keys(pads).length; }, state: function () { return state; }, joinUrl: function () { return JOIN + '?r=' + code; } };
})();

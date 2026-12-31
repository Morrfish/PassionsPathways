/* Morrfish Arcade: use a phone as the controller in every arcade game.
   back.js loads this on every game page (and the arcade page loads it too). It:
   1. loads MackPad (mack-family-galaxy/pad/host.js): phones join with a 4-letter code or a QR square and then show up
      to the game as ordinary game controllers, so a game that already reads controllers needs nothing else;
   2. adds the "Phone" button next to the Arcade button (F2 opens the same panel);
   3. for games that do NOT read controllers (only keys, mouse or taps), works the game for the phone:
        - menus: the stick / d-pad moves a gold highlight between the buttons on screen, A presses, B goes back (Esc);
        - play: the phone's buttons press the game's own keys (GAMES below), the right stick can turn the camera
          like a mouse, and games played by tapping get a pointer the stick moves (A taps, hold A to drag);
   4. tilt steering: games marked tilt get the phone's Wheel layout while playing (tilt the phone to steer).
   Whether a game reads controllers itself is seen while it runs (it asks for them), so a game that does is left alone.

   Adding a game: add a line to GAMES with its folder name. Leave it empty ({}) if the game reads controllers.
     title   name shown on the phone
     keys    { up, down, left, right, a, b, x, y, lb, rb, lt, rt, select, start }: key codes ('Space', 'KeyE', 'ArrowLeft'...)
     labels  words under the phone's buttons: { 0: 'Jump' } (0 A, 1 B, 2 X, 3 Y, 4 L, 5 R, 8 Select, 9 Start, ls, rs)
     sticks  2: the phone shows a right stick too. Give it to every game that reads the right stick itself (first-person and
             camera games); the stick's word goes in labels.rs ('Look', 'Camera'...)
     analog  left / right keys are pulsed so a light tilt steers gently       steps  left / right are taps, faster when pushed harder
     look    the right stick turns the camera like a mouse                    fire   RT = left mouse button, LT = right mouse button
     cursor  'canvas': a pointer on the game's canvas (tapping and dragging games), the highlight in menus;
             'always': a pointer everywhere
     play    function: true while the game is being played (keys), false in menus (highlight). Default: what is in the middle
             of the screen (the game's canvas = playing)
     tilt    use the Wheel layout while playing; wheel: { gas, brake, gasLabel, brakeLabel, buttons } as in pad/README.md
     art     the phone pictures in arcade/pad-art/<folder>/ are ready (see arcade/pad-art/README.md)
   Every new game also gets phone-picture prompts in the Drive doc (see arcade/pad-art/README.md). */
(function () {
  'use strict';
  if (window.__arcadePhone) return; window.__arcadePhone = true;
  var me = document.currentScript, HOME = me && me.src ? me.src.replace(/phone\.js(\?.*)?$/, '') : '../arcade/';
  var HOST = HOME + '../mack-family-galaxy/pad/host.js?v=4';
  var ARROWS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
  var WASD = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' };
  function gv(expr) { try { return Function('try{return (' + expr + ')}catch(e){return undefined}')(); } catch (e) { return undefined; } }   // reads a game's top-level variable
  function shown(sel) { var e = document.querySelector(sel); if (!e) return false; var r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; }
  var TWO = function (rs) { return { sticks: 2, labels: { rs: rs } }; };          // a game that reads both sticks itself
  var HORROR = function (title) { return {
    title: title, keys: { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', a: ['KeyE', 'Space'], b: 'KeyC', x: 'KeyG', y: 'KeyF', lb: 'ShiftLeft', rb: 'ShiftLeft', select: 'KeyN', start: 'Escape' },
    look: true, labels: { 0: 'Use / Hide', 1: 'Sneak', 2: 'Throw', 3: 'Light', 4: 'Run', 5: 'Run', 8: 'Map', ls: 'Walk', rs: 'Look' },
    play: function () { var s = gv('G.state'); return s === undefined ? undefined : s === 'play' || s === 'cine'; } }; };
  /* games whose own phone-controller pictures are in arcade/pad-art/<game>/ (made with the prompts in the Drive doc) */
  var ART = ('friday-night-thunder grimvale promptlands power-surge atomic-knockout sunclaw-squad bricks-of-bethlehem extraordinary-bricks ' +
    'star-crossed-bricks specimen-zero elephantman console-history-games bot-shop pocket-rally starpipe cryptid-patrol monster-canyon ' +
    'xeno-swarm animal-tag hearthguard charlotte-ostrich 12-frights-of-xmas rotdolph sanity-claws checkfire pixel-pour wildkin-outpost ' +
    'twenty-questions robot-arcade sketchy-behavior').split(' ');
  var GAMES = {
    'arcade': { title: 'Morrfish Arcade', cursor: false },
    'friday-night-thunder': TWO('Hit stick'), 'grimvale': TWO('Look'), 'promptlands': TWO('Look'), 'power-surge': TWO('Look'), 'atomic-knockout': {},
    'sunclaw-squad': TWO('Camera'), 'bricks-of-bethlehem': TWO('Camera'), 'extraordinary-bricks': TWO('Camera'), 'star-crossed-bricks': TWO('Camera'),
    'specimen-zero': TWO('Camera'), 'elephantman': TWO('Camera'), 'console-history-games': TWO('Camera'), 'bot-shop': {},
    'pocket-rally': { tilt: true, wheel: { gas: [10], gasLabel: 'Drive', brake: [6], brakeLabel: 'Brake', buttons: [] } },
    'starpipe': { title: 'Starpipe', keys: { left: 'ArrowLeft', right: 'ArrowRight', up: 'Space', a: 'Space', b: 'Space', start: 'Escape' }, analog: true, labels: { 0: 'Jump', 1: 'Jump' },
      tilt: true, wheel: { gas: [0], gasLabel: 'Jump', brake: [0], brakeLabel: 'Jump', buttons: [] } },
    'cryptid-patrol': { title: 'Cryptid Patrol', keys: { left: 'ArrowLeft', right: 'ArrowRight', a: 'Space', start: 'Escape' }, analog: true, labels: { 0: 'Go' },
      play: function () { var m = gv('mode'); return m === undefined ? undefined : m === 'play' || m === 'ready'; },
      tilt: true, wheel: { gas: [0], gasLabel: 'Go', brake: [9], brakeLabel: 'Pause', buttons: [] } },
    'monster-canyon': { title: 'Monster Canyon', keys: { left: 'ArrowLeft', right: 'ArrowRight', a: 'Space', start: 'Escape' }, analog: true, labels: { 0: 'Go' },
      play: function () { var m = gv('mode'); return m === undefined ? undefined : m === 'play' || m === 'ready'; },
      tilt: true, wheel: { gas: [0], gasLabel: 'Go', brake: [9], brakeLabel: 'Pause', buttons: [] } },
    'xeno-swarm': { title: 'Xeno Swarm', keys: { left: 'ArrowLeft', right: 'ArrowRight', a: 'Space' }, steps: true, labels: { 0: 'Go' },
      tilt: true, wheel: { gas: [0], gasLabel: 'Go', brake: [0], brakeLabel: 'Go', buttons: [] } },
    'animal-tag': { title: 'Wild Tag', keys: { dirs: ARROWS, a: 'Space', b: 'KeyC', x: 'KeyE', y: 'KeyE', select: 'Tab', start: 'Escape' },
      labels: { 0: 'Jump', 1: 'Crouch', 2: 'Power', 3: 'Power', 8: 'Scores' }, play: function () { var m = document.getElementById('menu'); return m ? m.classList.contains('hide') : undefined; } },
    'hearthguard': { title: 'Hearthguard', keys: { dirs: ARROWS, a: 'Space', x: 'Enter', lb: 'Digit1', rb: 'Digit2', start: 'Escape' },
      labels: { 0: 'Charge', 2: 'Send wave', 4: 'Build 1', 5: 'Build 2' } },
    'charlotte-ostrich': { title: 'Charlotte the Ostrich', keys: { dirs: ARROWS, a: 'Space', select: 'KeyM', start: 'Escape' }, labels: { 0: 'Next', 8: 'Sound', ls: 'Hop' } },
    '12-frights-of-xmas': HORROR('The 12 Frights of Xmas'), 'rotdolph': HORROR('Rotdolph the Dread-Nosed Reindeer'), 'sanity-claws': HORROR("Sanity Claws' Workshop"),
    'checkfire': { title: 'Checkfire', keys: { dirs: WASD, a: 'Space', b: 'KeyV', x: 'KeyR', y: 'KeyQ', lb: 'ShiftLeft', rb: 'KeyF', select: 'Escape', start: 'Escape' },
      look: true, fire: true, cursor: 'canvas', labels: { 0: 'Jump', 1: 'Melee', 2: 'Reload', 3: 'Power', 4: 'Sprint', 5: 'Hook', 6: 'Aim', 7: 'Fire', rs: 'Aim' },
      play: function () { return !!gv('G.mode==="duel"&&D.active&&D.fighting&&!D.paused'); } },
    'the-floor-is-fine': { title: 'The Floor Is Fine', keys: { left: 'ArrowLeft', right: 'ArrowRight', a: 'Space', b: 'Space', x: 'KeyR', start: 'Escape' },
      labels: { 0: 'Jump', 1: 'Jump', 2: 'Restart', 9: 'Levels', ls: 'Run' }, play: function () { return !document.querySelector('.over:not([hidden])'); } },
    'pixel-pour': { title: 'Pixel Pour', cursor: 'canvas' },
    'wildkin-outpost': { title: 'Wildkin Outpost', cursor: 'canvas' },
    'sketchy-behavior': { title: 'Sketchy Behavior' },
    'twenty-questions': { title: 'Mind Reader 20' },
    'robot-arcade': { title: 'Robot Code Arcade' }
  };
  /* which game is this page: the first folder after the site root (the arcade page itself is "arcade") */
  var path = location.pathname.replace(/^\/PassionsPathways\//i, '/').split('/').filter(Boolean);
  var GID = path[0] && !/\.html?$/.test(path[0]) ? path[0] : 'arcade', C = GAMES[GID] || {};

  /* ---------------------------------------------------------------- load MackPad */
  var host = document.createElement('script');
  host.src = HOST; host.async = false;
  host.dataset.game = C.title || (document.title || 'Morrfish Arcade').split(/ [|\-–—] /)[0].slice(0, 40);
  host.dataset.layout = 'gamepad'; host.dataset.launcher = 'off'; host.dataset.corner = 'bl'; host.dataset.brand = 'arcade';
  if ((C.art || ART.indexOf(GID) >= 0) && /^(https:|http:\/\/(localhost|127\.0\.0\.1)[:\/])/.test(HOME)) host.dataset.art = new URL('pad-art/' + GID + '/', HOME).href;
  host.onload = ready;
  (document.head || document.documentElement).appendChild(host);

  var lastNative = -1e9, mine = false;
  function ready() {
    var M = window.MackPad; if (!M) return;
    /* see whether the game asks for controllers itself */
    var orig = navigator.getGamepads;
    if (orig) { var wrap = function () { if (!mine) lastNative = performance.now(); return orig.apply(navigator, arguments); }; try { navigator.getGamepads = wrap; } catch (e) { } if (navigator.getGamepads !== wrap) { try { Object.defineProperty(navigator, 'getGamepads', { value: wrap, configurable: true, writable: true }); } catch (e) { } } }
    var o = { playing: function () { return !inMenu; } };
    if (C.labels || C.look || C.sticks) o.pad = { sticks: C.look || C.sticks === 2 ? 2 : 1, labels: C.labels || {} };
    if (C.tilt) { o.layout = 'wheel'; o.wheel = C.wheel || {}; }
    M.init(o);
    M.on('change', label); label();
    setInterval(tick, 16);
  }

  /* ---------------------------------------------------------------- the Phone button next to the Arcade button */
  var btn = null;
  function button() {
    if (btn) return;
    var bar = document.getElementById('arcadeBar'); if (!bar) return;
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'arcadePhone';
    btn.title = 'Use a phone as the controller (F2)'; btn.setAttribute('aria-label', 'Use a phone as the controller');
    btn.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:4px 11px;font:600 12px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#fff;' +
      'letter-spacing:.3px;background:rgba(20,12,40,.62);border:1px solid rgba(90,220,255,.75);border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer;' +
      'opacity:.72;transition:opacity .2s,background .2s;-webkit-tap-highlight-color:transparent;user-select:none;pointer-events:auto';
    btn.addEventListener('mouseenter', function () { btn.style.opacity = '1'; btn.style.background = 'rgba(20,90,120,.9)'; });
    btn.addEventListener('mouseleave', function () { btn.style.opacity = '.72'; btn.style.background = 'rgba(20,12,40,.62)'; });
    ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown'].forEach(function (ev) { btn.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    btn.addEventListener('click', function (e) { e.preventDefault(); if (window.MackPad) window.MackPad.open(); btn.blur(); });
    bar.appendChild(btn); label();
  }
  function label() {
    if (!btn) return;
    var n = window.MackPad ? window.MackPad.count() : 0;
    btn.innerHTML = '<svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true"><rect x="1" y="1" width="8" height="12" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="5" cy="10.6" r=".9" fill="currentColor"/></svg>' + (n ? n + (n === 1 ? ' phone' : ' phones') : 'Phone');
  }
  window.__arcadePhoneButton = button;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', button); else button();

  /* ---------------------------------------------------------------- reading the phones */
  function pads() { var M = window.MackPad; if (!M) return []; return M.pads().filter(function (p) { return p && p.connected !== false; }); }
  function read() {
    var I = { ax: 0, ay: 0, rx: 0, ry: 0, b: {} }, l = pads();
    l.forEach(function (p) {
      for (var i = 0; i < 17; i++) if (p.buttons[i] && p.buttons[i].pressed) I.b[i] = 1;
      var ax = p.axes[0] || 0, ay = p.axes[1] || 0; if (Math.abs(ax) > Math.abs(I.ax)) I.ax = ax; if (Math.abs(ay) > Math.abs(I.ay)) I.ay = ay;
      var rx = p.axes[2] || 0, ry = p.axes[3] || 0; if (Math.abs(rx) > Math.abs(I.rx)) I.rx = rx; if (Math.abs(ry) > Math.abs(I.ry)) I.ry = ry;
    });
    if (I.b[14]) I.ax = -1; if (I.b[15]) I.ax = 1; if (I.b[12]) I.ay = -1; if (I.b[13]) I.ay = 1;
    I.n = l.length; return I;
  }

  /* ---------------------------------------------------------------- the main loop */
  var inMenu = true, modeWas = '', last = performance.now();
  function native() { return performance.now() - lastNative < 1500; }
  /* playing = the middle of the screen shows the game's canvas, looking through see-through layers (HUDs), and no
     Play / Continue / Retry button is showing */
  var mainT = 0, mainOn = false;
  function solid(e) { var cs = getComputedStyle(e), m = /rgba?\(([^)]+)\)/.exec(cs.backgroundColor), a = m ? (m[1].split(',')[3] == null ? 1 : +m[1].split(',')[3]) : 0; return a > 0.3 || (cs.backgroundImage && cs.backgroundImage !== 'none'); }
  function centreIsGame(strict) {
    var l = document.elementsFromPoint ? document.elementsFromPoint(innerWidth / 2, innerHeight / 2) : [document.elementFromPoint(innerWidth / 2, innerHeight / 2)];
    for (var i = 0; i < l.length; i++) { var e = l[i]; if (!e || ours(e)) continue; if (e.tagName === 'CANVAS' || e === document.body || e === document.documentElement) return strict ? e.tagName === 'CANVAS' : true; if (solid(e)) return false; }
    return !strict;
  }
  function mainShowing() {
    var t = performance.now(); if (t < mainT) return mainOn; mainT = t + 300; mainOn = false;
    var l = document.querySelectorAll('button,[role="button"],a.btn,.btn'); for (var i = 0; i < l.length && i < 400; i++) { var e = l[i]; if (ours(e)) continue; var im = e.querySelector('img[alt]'), tx = ((e.innerText || '').trim() || e.getAttribute('aria-label') || (im && im.alt) || ''); if (!/^[^a-z0-9]*(play|start|continue|new game|retry|try again|next level|resume)\b/i.test(tx)) continue; var r = e.getBoundingClientRect(); if (r.width > 40 && r.height > 20 && r.bottom > 0 && r.top < innerHeight && usable(e)) { mainOn = true; break; } }
    return mainOn;
  }
  function tick() {
    var t = performance.now(), dt = Math.min(0.1, (t - last) / 1000); last = t;
    var I = read();
    if (!I.n || native() || (window.MackPad && window.MackPad.isOpen())) { setMode(''); inMenu = !native(); return; }
    var p = typeof C.play === 'function' ? C.play() : undefined, onCanvas = centreIsGame() && !mainShowing(), canvasNow = C.cursor === 'canvas' && centreIsGame(true) && !mainShowing();
    if (p === undefined) p = !!(C.keys || C.look) && onCanvas;
    inMenu = !p;
    if (C.cursor === 'always' || (inMenu && canvasNow)) { inMenu = false; setMode('cursor'); cursor(I, dt); return; }
    if (inMenu && setMode('focus') && focus(I)) return;
    if (C.keys || C.look || C.fire) { setMode('keys'); keys(I, dt, t); return; }
    if (inMenu) return;
    setMode('cursor'); cursor(I, dt);                 // nothing else fits: a pointer works everywhere
  }
  function setMode(m) {
    if (m === modeWas) return true;
    if (modeWas === 'keys') releaseKeys();
    if (modeWas === 'cursor') cursorOff();
    if (m === 'cursor') { cx = innerWidth / 2; cy = innerHeight / 2; }
    if (modeWas === 'focus') ringOff();
    modeWas = m; return true;
  }

  /* ---------------------------------------------------------------- pressing keys */
  var KC = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Space: 32, Enter: 13, Escape: 27, Tab: 9, ShiftLeft: 16, ShiftRight: 16, ControlLeft: 17, Backspace: 8 };
  function kinfo(code) {
    if (/^Key[A-Z]$/.test(code)) return [code[3].toLowerCase(), code.charCodeAt(3)];
    if (/^Digit\d$/.test(code)) return [code[5], 48 + +code[5]];
    var key = code === 'Space' ? ' ' : /^Shift/.test(code) ? 'Shift' : /^Control/.test(code) ? 'Control' : code;
    return [key, KC[code] || 0];
  }
  function keyTarget() { var a = document.activeElement; return a && a !== document.body && a.isConnected && !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.id !== 'arcadePhone' ? a : (document.body || document.documentElement); }
  function sendKey(type, code) {
    var k = kinfo(code), e;
    try { e = new KeyboardEvent(type, { key: k[0], code: code, keyCode: k[1], which: k[1], bubbles: true, cancelable: true, composed: true, view: window }); } catch (er) { return; }
    try { Object.defineProperty(e, 'keyCode', { get: function () { return k[1]; } }); Object.defineProperty(e, 'which', { get: function () { return k[1]; } }); } catch (er) { }
    keyTarget().dispatchEvent(e);
  }
  var held = {}, stepT = { l: 0, r: 0 };
  function releaseKeys() { for (var c in held) sendKey('keyup', c); held = {}; lookEnd(); fireSet(0, false); fireSet(2, false); }
  function list(v) { return v == null ? [] : v instanceof Array ? v : [v]; }
  function keys(I, dt, t) {
    var K = C.keys || {}, D = K.dirs || { up: K.up, down: K.down, left: K.left, right: K.right }, want = {};
    var add = function (v) { list(v).forEach(function (c) { want[c] = 1; }); };
    var ax = I.ax, ay = I.ay, mag = Math.abs(ax);
    if (C.steps) {                                         // a tap per step, quicker the further it is pushed
      ['l', 'r'].forEach(function (s) {
        var on = s === 'l' ? ax < -0.3 : ax > 0.3, code = s === 'l' ? D.left : D.right;
        if (!on) { stepT[s] = 0; return; }
        if (t >= stepT[s]) { list(code).forEach(function (c) { sendKey('keydown', c); sendKey('keyup', c); }); stepT[s] = t + (stepT[s] ? 330 - 240 * Math.min(1, mag) : 330); }
      });
    } else if (C.analog && mag > 0.12 && mag < 0.85) {     // a light tilt: hold the key part of the time
      if ((t % 140) / 140 < (mag - 0.12) / 0.73) add(ax < 0 ? D.left : D.right);
    } else { if (ax < -0.5) add(D.left); if (ax > 0.5) add(D.right); }
    if (ay < -0.5) add(D.up); if (ay > 0.5) add(D.down);
    var B = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, select: 8, start: 9, ls: 10, rs: 11 };
    if (!C.fire) { B.lt = 6; B.rt = 7; }
    for (var n in B) if (I.b[B[n]] && K[n]) add(K[n]);
    for (var c in want) if (!held[c]) { held[c] = 1; sendKey('keydown', c); }
    for (c in held) if (!want[c]) { delete held[c]; sendKey('keyup', c); }
    if (C.look) look(I, dt);
    if (C.fire) { fireSet(0, !!I.b[7]); fireSet(2, !!I.b[6]); }
  }

  /* ---------------------------------------------------------------- right stick = mouse look, triggers = mouse buttons */
  var looking = false, fireOn = {};
  function lookEl() { var c = document.querySelectorAll('canvas'), best = null, a = 0; for (var i = 0; i < c.length; i++) { var r = c[i].getBoundingClientRect(); if (r.width * r.height > a) { a = r.width * r.height; best = c[i]; } } return best || document.body; }
  function mouse(type, el, o) {
    o = o || {}; var r = el.getBoundingClientRect(), x = o.x != null ? o.x : r.left + r.width / 2, y = o.y != null ? o.y : r.top + r.height / 2;
    var init = { bubbles: true, cancelable: true, composed: true, view: window, clientX: x, clientY: y, screenX: x, screenY: y, button: o.button || 0, buttons: o.buttons || 0, movementX: o.mx || 0, movementY: o.my || 0, detail: 1 };
    var e; if (/^pointer/.test(type) && window.PointerEvent) { init.pointerId = 1; init.pointerType = 'mouse'; init.isPrimary = true; init.width = 1; init.height = 1; init.pressure = o.buttons ? 0.5 : 0; e = new PointerEvent(type, init); } else e = new MouseEvent(type, init);
    if (o.mx || o.my) { try { Object.defineProperty(e, 'movementX', { get: function () { return o.mx || 0; } }); Object.defineProperty(e, 'movementY', { get: function () { return o.my || 0; } }); } catch (er) { } }
    el.dispatchEvent(e);
  }
  function look(I, dt) {
    var rx = I.rx, ry = I.ry, m = Math.hypot(rx, ry);
    if (m < 0.15) { lookEnd(); return; }
    var el = lookEl();
    if (!looking) { looking = true; mouse('mousedown', el, { button: 1, buttons: 4 }); }   // middle button: lets the game follow the mouse without firing
    var s = 900 * Math.pow((m - 0.15) / 0.85, 1.6) / m * dt;
    mouse('mousemove', el, { mx: rx * s, my: ry * s * 0.75, buttons: 4 });
  }
  function lookEnd() { if (!looking) return; looking = false; mouse('mouseup', lookEl(), { button: 1 }); }
  function fireSet(button, on) {
    if (!!fireOn[button] === on) return; fireOn[button] = on;
    var el = lookEl(); mouse(on ? 'mousedown' : 'mouseup', on ? el : window.document.body, { button: button, buttons: on ? (button === 2 ? 2 : 1) : 0 });
  }

  /* ---------------------------------------------------------------- menus: a gold highlight that jumps between buttons */
  var ring = null, cur = null, curC = null, cands = [], scanT = 0, navT = 0, prev = {};
  var SEL = 'button,a[href],[onclick],[role="button"],[role="tab"],[role="option"],[role="menuitem"],[role="radio"],[role="checkbox"],input:not([type="hidden"]),select,summary,label[for],[tabindex]:not([tabindex="-1"])';
  function ours(e) { return e.closest && e.closest('#arcadeBar,#mackpad-host,#arcadePhoneRing,#arcadePhoneCursor'); }
  function scrollable(e) { for (var i = 0; e && i < 10; i++, e = e.parentElement) { var s = getComputedStyle(e); if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (e.scrollHeight > e.clientHeight + 4 || e.scrollWidth > e.clientWidth + 4)) return true; } var d = document.scrollingElement; return d && d.scrollHeight > innerHeight + 4; }
  function usable(e) {
    if (ours(e) || e.disabled || e.getAttribute('aria-disabled') === 'true' || e.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
    var r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) return false;
    var s = getComputedStyle(e); if (s.visibility === 'hidden' || s.pointerEvents === 'none') return false;
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return scrollable(e);
    var h = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, x)), Math.min(innerHeight - 1, Math.max(0, y)));
    return !!h && (h === e || e.contains(h) || (h.closest && h.closest('label') && h.closest('label').control === e));
  }
  function scan() {
    var seen = [], has = new Set(), out = [], all = document.querySelectorAll(SEL), i, e;
    for (i = 0; i < all.length; i++) { seen.push(all[i]); has.add(all[i]); }
    var more = document.querySelectorAll('div,span,li,img,td,section,article,figure,p,h1,h2,h3,h4,svg,canvas'), n = Math.min(more.length, 2500);
    for (i = 0; i < n; i++) { e = more[i]; if (has.has(e)) continue; var cs = getComputedStyle(e); if (cs.cursor !== 'pointer') continue; var p = e.parentElement; if (p && getComputedStyle(p).cursor === 'pointer') continue; seen.push(e); has.add(e); }
    for (i = 0; i < seen.length; i++) { e = seen[i]; if (!usable(e)) continue; var inside = false; for (var q = e.parentElement; q; q = q.parentElement) if (has.has(q) && /^(BUTTON|A|LABEL|SUMMARY)$/.test(q.tagName)) { inside = true; break; } if (!inside) out.push(e); }
    return out;
  }
  function mid(e) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r }; }
  function ringOn(e) {
    if (!ring) { ring = document.createElement('div'); ring.id = 'arcadePhoneRing'; ring.setAttribute('aria-hidden', 'true'); ring.style.cssText = 'position:fixed;z-index:2147483600;pointer-events:none;border:3px solid #ffd23f;border-radius:12px;box-shadow:0 0 0 3px rgba(0,0,0,.45),0 0 18px 4px rgba(255,210,63,.75);transition:left .12s,top .12s,width .12s,height .12s;left:0;top:0;width:0;height:0'; (document.body || document.documentElement).appendChild(ring); }
    var r = e.getBoundingClientRect(); ring.style.display = 'block';
    ring.style.left = (r.left - 5) + 'px'; ring.style.top = (r.top - 5) + 'px'; ring.style.width = (r.width + 4) + 'px'; ring.style.height = (r.height + 4) + 'px';
    var br = parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, pc = /%/.test(getComputedStyle(e).borderTopLeftRadius); ring.style.borderRadius = (pc ? Math.min(r.width, r.height) * br / 100 : Math.min(br, Math.min(r.width, r.height) / 2)) + 4 + 'px';
  }
  function ringOff() { if (ring) ring.style.display = 'none'; cur = null; }
  function pick(from, dx, dy) {
    var best = null, bs = 1e9, a = mid(from);
    cands.forEach(function (c) {
      if (c === from) return; var b = mid(c), vx = b.x - a.x, vy = b.y - a.y, along = vx * dx + vy * dy, perp = Math.abs(vx * dy - vy * dx);
      if (along < 4) return; var s = along + perp * 2.2; if (s < bs) { bs = s; best = c; }
    });
    return best;
  }
  function typing(c) { return c.tagName === 'TEXTAREA' || (c.tagName === 'INPUT' && /^(text|search|email|number|password|)$/.test(c.type)); }
  function nearest(pt) { var best = null, bd = 1e12, all = cands.every(typing); cands.forEach(function (c) { if (!all && typing(c)) return; var b = mid(c), d = (b.x - pt.x) * (b.x - pt.x) + (b.y - pt.y) * (b.y - pt.y); if (d < bd) { bd = d; best = c; } }); return best; }
  var MAIN = /^[^a-z0-9]*(play|start|continue|resume|new game|begin|let's go|go|retry|try again|next|ok|okay)\b/i;
  function primary() { var best = null, ba = 0; cands.forEach(function (c) { var im = c.querySelector && c.querySelector('img[alt]'), t = ((c.innerText || '').trim() || c.value || c.getAttribute('aria-label') || (im && im.alt) || '').trim().slice(0, 40), r = c.getBoundingClientRect(); if (MAIN.test(t) && r.width * r.height > ba && r.bottom > 0 && r.top < innerHeight) { ba = r.width * r.height; best = c; } }); return best; }
  function press(e) {
    if (e.tagName === 'SELECT') { e.selectedIndex = (e.selectedIndex + 1) % e.options.length; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return; }
    if (e.tagName === 'INPUT' && /^(text|search|email|number|password|)$/.test(e.type)) { e.focus(); return; }
    var m = mid(e), x = Math.max(1, Math.min(innerWidth - 2, m.x)), y = Math.max(1, Math.min(innerHeight - 2, m.y)), h = document.elementFromPoint(x, y), t = h && e.contains(h) ? h : e;
    var o = { x: x, y: y, buttons: 1 };
    mouse('pointerdown', t, o); mouse('mousedown', t, o); o.buttons = 0; mouse('pointerup', t, o); mouse('mouseup', t, o); mouse('click', t, o);
    if (e.focus && e.isConnected) { try { e.focus({ preventScroll: true }); } catch (er) { } }
  }
  function nudge(e, d) { var st = +e.step || 1, v = Math.min(+e.max || 100, Math.max(+e.min || 0, +e.value + d * st * Math.max(1, Math.round(((+e.max || 100) - (+e.min || 0)) / st / 20)))); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
  function focus(I) {
    var t = performance.now();
    if (t > scanT) { cands = scan(); scanT = t + 350; }
    if (!cands.length) { ringOff(); curC = null; return false; }
    if (cur && cands.indexOf(cur) < 0 && !cur.isConnected) curC = null;
    if (!cur || cands.indexOf(cur) < 0) {
      var a = document.activeElement; cur = a && cands.indexOf(a) >= 0 && !/^(INPUT|TEXTAREA)$/.test(a.tagName) ? a : primary() || nearest(curC || { x: innerWidth / 2, y: innerHeight * 0.55 });
    }
    var h = {}; if (I.ay < -0.55) h.u = 1; if (I.ay > 0.55) h.d = 1; if (I.ax < -0.55) h.l = 1; if (I.ax > 0.55) h.r = 1; if (I.b[0]) h.ok = 1; if (I.b[1]) h.back = 1; if (I.b[9]) h.start = 1;
    var dir = h.u ? [0, -1] : h.d ? [0, 1] : h.l ? [-1, 0] : h.r ? [1, 0] : null, dk = h.u ? 'u' : h.d ? 'd' : h.l ? 'l' : h.r ? 'r' : '';
    if (dir && (!prev[dk] || t > navT)) {
      if (cur.type === 'range' && !h.u && !h.d) nudge(cur, dir[0]);
      else { var n = pick(cur, dir[0], dir[1]); if (n) { cur = n; if (n.scrollIntoView) { var r = n.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } } }
      navT = t + (prev[dk] ? 140 : 380);
    }
    if (h.ok && !prev.ok) press(cur);
    if ((h.back && !prev.back) || (h.start && !prev.start)) { sendKey('keydown', 'Escape'); sendKey('keyup', 'Escape'); }
    prev = h; prev[dk] = 1;
    if (cur && cur.isConnected) { curC = mid(cur); ringOn(cur); }
    return true;
  }

  /* ---------------------------------------------------------------- tapping games: a pointer the stick moves */
  var cz = null, cx = -1, cy = -1, down = false, cIdle = 0, cPrev = {};
  function cursorEl() {
    if (cz) return cz;
    cz = document.createElement('div'); cz.id = 'arcadePhoneCursor'; cz.setAttribute('aria-hidden', 'true');
    cz.style.cssText = 'position:fixed;z-index:2147483601;pointer-events:none;left:0;top:0;width:34px;height:34px;margin:-4px 0 0 -4px;transition:transform .08s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))';
    cz.innerHTML = '<svg width="34" height="34" viewBox="0 0 34 34"><path d="M4 3 L4 27 L10.5 21 L15 31 L19.5 29 L15 19.5 L24 19.5 Z" fill="#ffd23f" stroke="#1a0f2e" stroke-width="2.2" stroke-linejoin="round"/></svg>';
    (document.body || document.documentElement).appendChild(cz); return cz;
  }
  function cursorOff() { if (down) { up(); } if (cz) cz.style.display = 'none'; }
  function at() { var e = document.elementFromPoint(cx, cy); return e && !ours(e) ? e : document.body; }
  function up() { var t = at(), o = { x: cx, y: cy }; down = false; mouse('pointerup', t, o); mouse('mouseup', t, o); if (cPrev.t === t || (cPrev.t && cPrev.t.contains(t))) mouse('click', t, o); }
  function cursor(I, dt) {
    var z = cursorEl(); if (cx < 0) { cx = innerWidth / 2; cy = innerHeight / 2; }
    var ax = I.ax, ay = I.ay, m = Math.hypot(ax, ay), moved = false;
    if (m > 0.12) { var s = (1100 * Math.pow((Math.min(1, m) - 0.12) / 0.88, 1.7) + 60) * dt / m; cx = Math.max(0, Math.min(innerWidth - 1, cx + ax * s)); cy = Math.max(0, Math.min(innerHeight - 1, cy + ay * s)); moved = true; }
    z.style.display = 'block'; z.style.left = cx + 'px'; z.style.top = cy + 'px';
    var A = !!I.b[0], o = { x: cx, y: cy };
    if (A && !down) { var t = at(); down = true; cPrev.t = t; z.style.transform = 'scale(.85)'; o.buttons = 1; mouse('pointerdown', t, o); mouse('mousedown', t, o); }
    else if (down && moved) { o.buttons = 1; var t2 = at(); mouse('pointermove', t2, o); mouse('mousemove', t2, o); }
    else if (moved) { var t3 = at(); mouse('pointermove', t3, o); mouse('mousemove', t3, o); }
    if (!A && down) { z.style.transform = ''; up(); }
    if ((I.b[1] && !cPrev.b) || (I.b[9] && !cPrev.s)) { sendKey('keydown', 'Escape'); sendKey('keyup', 'Escape'); }
    cPrev.b = !!I.b[1]; cPrev.s = !!I.b[9];
    if (C.keys) keys({ ax: 0, ay: 0, rx: 0, ry: 0, b: { 2: I.b[2], 3: I.b[3], 4: I.b[4], 5: I.b[5], 8: I.b[8] }, n: 1 }, dt, performance.now());
  }
  /* for tests: what the bridge is doing */
  window.__arcadePhoneState = function () { return { game: GID, mode: modeWas, menu: inMenu, native: native(), held: Object.keys(held), focus: cur ? (cur.id || cur.textContent || cur.tagName).trim().slice(0, 40) : null, cursor: cx >= 0 ? [Math.round(cx), Math.round(cy)] : null }; };
})();

// TITAN WASTE LAND - controls.
// Everything is turned into one PS4-style pad: cross, circle, square, triangle,
// L1 R1 L2 R2, L3 R3, select (Share), start (Options), the D-pad and two sticks.
// Keyboard + mouse, any USB / Bluetooth gamepad, and touch screens all feed it.
var TW = window.TW || (window.TW = {});

TW.input = (function () {
  var BTN = ['cross', 'circle', 'square', 'triangle', 'l1', 'r1', 'l2', 'r2', 'select', 'start', 'l3', 'r3', 'up', 'down', 'left', 'right'];
  var down = {}, prev = {}, keys = {}, mouseBtn = {}, touchBtn = {};
  var ax = { lx: 0, ly: 0, rx: 0, ry: 0 };
  var look = { dx: 0, dy: 0 };
  var usingPad = false, locked = false;
  BTN.forEach(function (b) { down[b] = false; prev[b] = false; });

  // keyboard layout (Evan's note: arrows = stick / d-pad, Z = cross, X = circle, Enter = start)
  var KEYMAP = {
    cross: ['Space', 'KeyZ'],
    circle: ['KeyC', 'ControlLeft', 'KeyX'],
    square: ['KeyE', 'KeyF', 'KeyR'],
    triangle: ['KeyQ', 'Tab', 'Digit1'],
    l1: ['KeyT'],
    r1: ['KeyV'],
    l3: ['ShiftLeft', 'ShiftRight'],
    r3: ['KeyB'],
    start: ['Enter', 'Escape', 'KeyP'],
    select: ['KeyM', 'Backspace'],
    right: ['KeyG', 'Digit4'],
    up: ['Digit2'], down: ['Digit3'], left: ['Digit5']
  };
  var MENUKEYS = { up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'] };
  var menuDown = {}, menuPrev = {};

  window.addEventListener('keydown', function (e) {
    if (e.code === 'Tab' || e.code === 'Space' || e.code.indexOf('Arrow') === 0 || e.code === 'Backspace') e.preventDefault();
    keys[e.code] = true; usingPad = false;
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  window.addEventListener('blur', function () { keys = {}; mouseBtn = {}; });
  window.addEventListener('mousedown', function (e) { mouseBtn[e.button] = true; usingPad = false; });
  window.addEventListener('mouseup', function (e) { mouseBtn[e.button] = false; });
  window.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('mousemove', function (e) {
    if (locked) { look.dx += e.movementX || 0; look.dy += e.movementY || 0; }
  });
  document.addEventListener('pointerlockchange', function () { locked = !!document.pointerLockElement; });

  // ---------------------------------------------------------------- touch
  var touch = { on: false, stickId: null, sx: 0, sy: 0, lookId: null, lx: 0, ly: 0, tlx: 0, tly: 0 };
  function setupTouch(root) {
    if (!('ontouchstart' in window)) return;
    touch.on = true; root.style.display = 'block';
    var stick = root.querySelector('#tStick'), knob = root.querySelector('#tKnob');
    root.addEventListener('touchstart', function (e) {
      TW.audio.init();
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i], el = t.target;
        if (el.dataset && el.dataset.b) { touchBtn[el.dataset.b] = t.identifier; el.classList.add('on'); continue; }
        if (t.clientX < window.innerWidth * 0.4 && touch.stickId == null) {
          touch.stickId = t.identifier; touch.sx = t.clientX; touch.sy = t.clientY;
          stick.style.left = (t.clientX - 60) + 'px'; stick.style.top = (t.clientY - 60) + 'px'; stick.style.opacity = 1;
        } else if (touch.lookId == null) { touch.lookId = t.identifier; touch.lx = t.clientX; touch.ly = t.clientY; }
      }
      e.preventDefault();
    }, { passive: false });
    root.addEventListener('touchmove', function (e) {
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i];
        if (t.identifier === touch.stickId) {
          var dx = (t.clientX - touch.sx) / 50, dy = (t.clientY - touch.sy) / 50, l = Math.hypot(dx, dy);
          if (l > 1) { dx /= l; dy /= l; }
          ax.tlx = dx; ax.tly = dy; knob.style.transform = 'translate(' + dx * 40 + 'px,' + dy * 40 + 'px)';
        } else if (t.identifier === touch.lookId) {
          look.dx += (t.clientX - touch.lx) * 1.6; look.dy += (t.clientY - touch.ly) * 1.6; touch.lx = t.clientX; touch.ly = t.clientY;
        }
      }
      e.preventDefault();
    }, { passive: false });
    function end(e) {
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i];
        if (t.identifier === touch.stickId) { touch.stickId = null; ax.tlx = 0; ax.tly = 0; knob.style.transform = ''; stick.style.opacity = 0.4; }
        if (t.identifier === touch.lookId) touch.lookId = null;
        for (var b in touchBtn) if (touchBtn[b] === t.identifier) { delete touchBtn[b]; var el = root.querySelector('[data-b="' + b + '"]'); if (el) el.classList.remove('on'); }
      }
    }
    root.addEventListener('touchend', end); root.addEventListener('touchcancel', end);
  }

  function dz(v, d) { d = d || 0.15; return Math.abs(v) < d ? 0 : (v - Math.sign(v) * d) / (1 - d); }

  // call once per frame
  function update() {
    BTN.forEach(function (b) { prev[b] = down[b]; down[b] = false; });
    for (var k in MENUKEYS) { menuPrev[k] = menuDown[k]; menuDown[k] = false; }
    var lx = 0, ly = 0, rx = 0, ry = 0;
    // keyboard
    for (var b in KEYMAP) for (var i = 0; i < KEYMAP[b].length; i++) if (keys[KEYMAP[b][i]]) down[b] = true;
    for (k in MENUKEYS) for (i = 0; i < MENUKEYS[k].length; i++) if (keys[MENUKEYS[k][i]]) menuDown[k] = true;
    if (keys.KeyW || keys.ArrowUp) ly -= 1; if (keys.KeyS || keys.ArrowDown) ly += 1;
    if (keys.KeyA || keys.ArrowLeft) lx -= 1; if (keys.KeyD || keys.ArrowRight) lx += 1;
    if (keys.KeyJ) rx -= 1; if (keys.KeyL) rx += 1; if (keys.KeyI) ry -= 1; if (keys.KeyK) ry += 1;
    if (mouseBtn[0]) down.r2 = true; if (mouseBtn[2]) down.l2 = true;
    if (keys.KeyH) down.l2 = true; if (keys.KeyU) down.r2 = true;   // aim/fire without a mouse
    // touch buttons
    for (b in touchBtn) down[b] = true;
    if (touch.on) { lx += ax.tlx || 0; ly += ax.tly || 0; }
    // gamepad (standard mapping)
    var pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (var p = 0; p < pads.length; p++) {
      var gp = pads[p]; if (!gp) continue;
      for (i = 0; i < 16 && i < gp.buttons.length; i++) {
        var pressed = gp.buttons[i].pressed || gp.buttons[i].value > 0.3;
        if (pressed) { down[BTN[i]] = true; usingPad = true; }
      }
      var a0 = dz(gp.axes[0] || 0), a1 = dz(gp.axes[1] || 0), a2 = dz(gp.axes[2] || 0), a3 = dz(gp.axes[3] || 0);
      if (a0 || a1 || a2 || a3) usingPad = true;
      lx += a0; ly += a1; rx += a2; ry += a3;
      if (gp.buttons[12] && gp.buttons[12].pressed) menuDown.up = true;
      if (gp.buttons[13] && gp.buttons[13].pressed) menuDown.down = true;
      if (gp.buttons[14] && gp.buttons[14].pressed) menuDown.left = true;
      if (gp.buttons[15] && gp.buttons[15].pressed) menuDown.right = true;
      if (a1 < -0.6) menuDown.up = true; if (a1 > 0.6) menuDown.down = true;
      if (a0 < -0.6) menuDown.left = true; if (a0 > 0.6) menuDown.right = true;
      break;
    }
    var l = Math.hypot(lx, ly); if (l > 1) { lx /= l; ly /= l; }
    ax.lx = lx; ax.ly = ly; ax.rx = Math.max(-1, Math.min(1, rx)); ax.ry = Math.max(-1, Math.min(1, ry));
  }
  function takeLook() { var r = { dx: look.dx, dy: look.dy }; look.dx = 0; look.dy = 0; return r; }

  return {
    update: update, takeLook: takeLook, setupTouch: setupTouch,
    held: function (b) { return down[b]; },
    pressed: function (b) { return down[b] && !prev[b]; },
    released: function (b) { return !down[b] && prev[b]; },
    menu: function (k) { return menuDown[k] && !menuPrev[k]; },
    ax: ax, get usingPad() { return usingPad; }, get locked() { return locked; }, get touch() { return touch.on; },
    clear: function () { keys = {}; mouseBtn = {}; }
  };
})();

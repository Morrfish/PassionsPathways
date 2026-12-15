// RENAGADE: input. Keyboard + mouse (Fortnite-style), any gamepad laid out like
// the original Xbox controller, and on-screen touch controls for tablets.
'use strict';
const INPUT = (() => {
  const I = {
    keys: new Set(), pressed: new Set(), mouseDX: 0, mouseDY: 0, lmb: false, rmb: false, wheel: 0,
    locked: false, padIndex: -1, padConnected: false, usingPad: false, touch: false,
    // the virtual state the game reads each frame
    s: { mx: 0, my: 0, lookX: 0, lookY: 0, fire: false, aim: false, sprint: false, jump: false, reload: false, use: false, swap: 0, weapon: 0, med: false, light: false, pause: false, handbrake: false, throttle: 0, steer: 0, confirm: false, back: false, up: false, down: false },
    sens: 1, invertY: false,
  };
  const canvasEl = () => document.getElementById('game');

  addEventListener('keydown', e => {
    if (e.repeat) { if (['Space', 'Tab'].includes(e.code)) e.preventDefault(); return; }
    I.keys.add(e.code); I.pressed.add(e.code); I.usingPad = false;
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', e => I.keys.delete(e.code));
  addEventListener('blur', () => { I.keys.clear(); I.lmb = I.rmb = false; });
  addEventListener('mousemove', e => { if (I.locked) { I.mouseDX += e.movementX; I.mouseDY += e.movementY; } });
  addEventListener('mousedown', e => {
    if (!I.locked) return;
    if (e.button === 0) { I.lmb = true; I.pressed.add('Mouse0'); }
    if (e.button === 2) I.rmb = true;
  });
  addEventListener('mouseup', e => { if (e.button === 0) I.lmb = false; if (e.button === 2) I.rmb = false; });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('wheel', e => { if (I.locked) I.wheel += Math.sign(e.deltaY); }, { passive: true });
  document.addEventListener('pointerlockchange', () => {
    I.locked = document.pointerLockElement === canvasEl();
    if (!I.locked && I.onUnlock) I.onUnlock();
  });
  I.lock = () => { if (I.touch || I.usingPad) return; const c = canvasEl(); if (c && c.requestPointerLock && !I.locked) { try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) {} } };
  I.unlock = () => { if (document.exitPointerLock && I.locked) document.exitPointerLock(); };
  addEventListener('gamepadconnected', e => { I.padIndex = e.gamepad.index; I.padConnected = true; });
  addEventListener('gamepaddisconnected', () => { I.padConnected = false; I.padIndex = -1; });

  // ---------- touch ----------
  const T = { stick: null, look: null, btn: {} };
  function setupTouch() {
    I.touch = true;
    document.body.classList.add('touch');
    const zone = document.getElementById('touch');
    const stick = document.getElementById('tStick'), knob = document.getElementById('tKnob');
    zone.addEventListener('touchstart', e => {
      for (const t of e.changedTouches) {
        const el = document.elementFromPoint(t.clientX, t.clientY);
        if (el && el.dataset && el.dataset.btn) { T.btn[el.dataset.btn] = t.identifier; I.pressed.add('T_' + el.dataset.btn); el.classList.add('on'); continue; }
        if (t.clientX < innerWidth * 0.4 && !T.stick) { T.stick = { id: t.identifier, x: t.clientX, y: t.clientY, dx: 0, dy: 0 }; stick.style.left = (t.clientX - 60) + 'px'; stick.style.top = (t.clientY - 60) + 'px'; stick.style.display = 'block'; }
        else if (!T.look) T.look = { id: t.identifier, x: t.clientX, y: t.clientY };
      }
      e.preventDefault();
    }, { passive: false });
    zone.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) {
        if (T.stick && t.identifier === T.stick.id) {
          let dx = t.clientX - T.stick.x, dy = t.clientY - T.stick.y; const d = Math.hypot(dx, dy); if (d > 50) { dx *= 50 / d; dy *= 50 / d; }
          T.stick.dx = dx / 50; T.stick.dy = dy / 50; knob.style.transform = `translate(${dx}px,${dy}px)`;
        } else if (T.look && t.identifier === T.look.id) {
          I.mouseDX += (t.clientX - T.look.x) * 2.2; I.mouseDY += (t.clientY - T.look.y) * 2.2; T.look.x = t.clientX; T.look.y = t.clientY;
        }
      }
      e.preventDefault();
    }, { passive: false });
    const end = e => {
      for (const t of e.changedTouches) {
        if (T.stick && t.identifier === T.stick.id) { T.stick = null; stick.style.display = 'none'; knob.style.transform = ''; }
        if (T.look && t.identifier === T.look.id) T.look = null;
        for (const k in T.btn) if (T.btn[k] === t.identifier) { delete T.btn[k]; const el = document.querySelector(`[data-btn="${k}"]`); if (el) el.classList.remove('on'); }
      }
    };
    zone.addEventListener('touchend', end); zone.addEventListener('touchcancel', end);
  }
  addEventListener('touchstart', function first() { removeEventListener('touchstart', first); setupTouch(); }, { passive: true });

  const DZ = v => Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84;
  let prevPad = [];
  I.poll = (dt, driving) => {
    const s = I.s, k = c => I.keys.has(c), p = c => I.pressed.has(c);
    // keyboard + mouse
    s.mx = (k('KeyD') || k('ArrowRight') ? 1 : 0) - (k('KeyA') || k('ArrowLeft') ? 1 : 0);
    s.my = (k('KeyW') || k('ArrowUp') ? 1 : 0) - (k('KeyS') || k('ArrowDown') ? 1 : 0);
    s.lookX = I.mouseDX * 0.0022 * I.sens; s.lookY = I.mouseDY * 0.0022 * I.sens * (I.invertY ? -1 : 1);
    I.mouseDX = 0; I.mouseDY = 0;
    s.fire = I.lmb; s.firePressed = p('Mouse0'); s.aim = I.rmb;
    s.sprint = k('ShiftLeft') || k('ShiftRight');
    s.jump = p('Space'); s.reload = p('KeyR'); s.use = p('KeyE'); s.med = p('KeyH') || p('KeyQ'); s.light = p('KeyF');
    s.pause = p('Escape') || p('KeyP');
    s.weapon = p('Digit1') ? 1 : p('Digit2') ? 2 : p('Digit3') ? 3 : 0;
    s.swap = I.wheel; I.wheel = 0;
    s.handbrake = k('Space'); s.throttle = s.my; s.steer = -s.mx;
    s.confirm = p('Enter') || p('Space'); s.back = p('Escape') || p('Backspace');
    s.up = p('ArrowUp') || p('KeyW'); s.down = p('ArrowDown') || p('KeyS');
    // gamepad (standard mapping; Xbox layout: A jump, X reload/use, Y swap, B med kit, RT fire, LT aim)
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null;
    for (const g of pads) if (g && g.connected) { gp = g; break; }
    if (gp) {
      const b = i => gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.4);
      const bp = i => b(i) && !prevPad[i];
      const ax = gp.axes.map(DZ);
      const any = ax.some(a => a !== 0) || gp.buttons.some(x => x.pressed);
      if (any) I.usingPad = true;
      if (I.usingPad) {
        if (ax[0] || ax[1]) { s.mx = ax[0]; s.my = -ax[1]; }
        if (ax[2] || ax[3]) { s.lookX = ax[2] * 3.2 * dt * I.sens * Math.abs(ax[2]); s.lookY = ax[3] * 2.4 * dt * I.sens * Math.abs(ax[3]) * (I.invertY ? -1 : 1); }
        if (b(7)) s.fire = true; if (bp(7)) s.firePressed = true;
        if (b(6)) s.aim = true;
        if (b(10)) s.sprint = true;
        if (bp(0)) { s.jump = true; s.confirm = true; }
        if (bp(2)) { s.reload = true; s.use = true; s.padX = true; }
        if (bp(3)) s.swap = 1;
        if (bp(1)) { s.back = true; s.med = true; }
        if (bp(4)) s.med = true;
        if (bp(5) || bp(12)) s.light = true;
        if (bp(9)) s.pause = true;
        if (bp(12)) s.up = true; if (bp(13)) s.down = true;
        if (driving) {
          s.throttle = (gp.buttons[7] ? gp.buttons[7].value : 0) - (gp.buttons[6] ? gp.buttons[6].value : 0);
          if (!s.throttle && ax[1]) s.throttle = -ax[1] * 0.0;
          s.steer = -ax[0]; s.handbrake = b(0);
        }
        if (Math.abs(ax[1]) > 0.6 && !prevPad.axUD) { if (ax[1] < 0) s.up = true; else s.down = true; }
        prevPad.axUD = Math.abs(ax[1]) > 0.6;
      }
      prevPad = Object.assign(gp.buttons.map(x => x.pressed || x.value > 0.4), { axUD: prevPad.axUD });
    }
    // touch
    if (I.touch) {
      if (T.stick) { s.mx = T.stick.dx; s.my = -T.stick.dy; }
      const tb = n => n in T.btn, tp = n => I.pressed.has('T_' + n);
      if (tb('fire')) s.fire = true; if (tp('fire')) s.firePressed = true;
      if (tb('aim')) s.aim = true;
      if (tb('sprint')) s.sprint = true;
      if (tp('jump')) s.jump = true; if (tp('reload')) s.reload = true; if (tp('use')) s.use = true;
      if (tp('swap')) s.swap = 1; if (tp('med')) s.med = true; if (tp('light')) s.light = true; if (tp('pause')) s.pause = true;
      if (driving) { s.throttle = tb('fire') ? 1 : tb('aim') ? -1 : s.my; s.steer = -s.mx; s.handbrake = tb('jump'); }
    }
    I.pressed.clear();
    return s;
  };
  return I;
})();

/* Friday Night Thunder: controllers and the keyboard.
   Every device (each gamepad, plus the keyboard) is read into the same shape:
     { mx, my, rx, ry, a, b, x, y, lb, rb, lt, rt, start, up, down, left, right }  and  .hit[name] = pressed this frame. */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {};
const keys = {};
const BTN = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'start', 'back', 'up', 'down', 'left', 'right', 'rs'];
function blank(id, name) { const d = { id, name, mx: 0, my: 0, rx: 0, ry: 0, hit: {}, prev: {}, flick: null, connected: true }; BTN.forEach(b => d[b] = false); return d; }
const kb = blank('kb', 'Keyboard'), pads = [];
FNT.devices = () => [kb].concat(pads.filter(p => p && p.connected));
FNT.device = id => id === 'kb' ? kb : pads.find(p => p && p.id === id);
addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; keys[e.code] = true; if (FNT.inGame && /Arrow|Space/.test(e.code)) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const dz = v => Math.abs(v) < .2 ? 0 : v;
FNT.pollInput = function () {
  // keyboard: WASD or arrows move, Space/Enter = A, K = B, J = X, I = Y, U and O = LB and RB, Shift = turbo, H = hit stick
  const k = kb, was = {}; BTN.forEach(b => was[b] = k[b]);
  k.mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); k.my = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  const m = Math.hypot(k.mx, k.my); if (m > 1) { k.mx /= m; k.my /= m; }
  k.a = !!(keys.Space || keys.Enter); k.b = !!(keys.KeyK || keys.Escape); k.x = !!keys.KeyJ; k.y = !!keys.KeyI; k.lb = !!keys.KeyU; k.rb = !!(keys.KeyO || keys.KeyL);
  k.rt = !!(keys.ShiftLeft || keys.ShiftRight); k.lt = !!keys.KeyQ; k.start = !!keys.KeyP; k.rs = !!keys.KeyH;
  k.up = !!(keys.ArrowUp || keys.KeyW); k.down = !!(keys.ArrowDown || keys.KeyS); k.left = !!(keys.ArrowLeft || keys.KeyA); k.right = !!(keys.ArrowRight || keys.KeyD);
  k.flick = null; if (k.rs && !was.rs) k.flick = (k.mx || k.my) ? [k.mx, k.my] : [0, 0];   // [0,0] = "the way I am facing"
  BTN.forEach(b => k.hit[b] = k[b] && !was[b]);
  const gp = navigator.getGamepads ? navigator.getGamepads() : [];
  for (let i = 0; i < 4; i++) {
    const g = gp[i]; let d = pads[i];
    if (!g || !g.connected) { if (d) { d.connected = false; d.armed = false; } continue; }
    if (!d) d = pads[i] = blank('gp' + i, 'Controller ' + (i + 1));
    d.connected = true; const w = {}; BTN.forEach(b => w[b] = d[b]); const prx = d.rx, pry = d.ry;
    const B = n => !!(g.buttons[n] && (g.buttons[n].pressed || g.buttons[n].value > .4));
    d.mx = dz(g.axes[0] || 0); d.my = dz(g.axes[1] || 0); d.rx = dz(g.axes[2] || 0); d.ry = dz(g.axes[3] || 0);
    d.a = B(0); d.b = B(1); d.x = B(2); d.y = B(3); d.lb = B(4); d.rb = B(5); d.lt = B(6); d.rt = B(7); d.back = B(8); d.start = B(9); d.rs = B(11);
    d.up = B(12) || d.my < -.6; d.down = B(13) || d.my > .6; d.left = B(14) || d.mx < -.6; d.right = B(15) || d.mx > .6;
    if (B(12) || B(13) || B(14) || B(15)) { d.mx = (B(15) ? 1 : 0) - (B(14) ? 1 : 0) || d.mx; d.my = (B(13) ? 1 : 0) - (B(12) ? 1 : 0) || d.my; }
    // the hit stick: a quick push of the right stick (or a click of it)
    // It fires once per push: the stick has to come back near the middle (FLICK.rest) before it can fire again,
    // so a stick held over, or wobbling at the edge, cannot fire twice. A short gap (FLICK.gap) stops double hits.
    d.flick = null; const rm = Math.hypot(g.axes[2] || 0, g.axes[3] || 0), now = performance.now() / 1000;
    if (rm <= FLICK.rest) d.armed = true;
    if (rm >= FLICK.push && d.armed) { d.armed = false; if (now >= (d.flickAt || 0)) { d.flickAt = now + FLICK.gap; d.flick = [(g.axes[2] || 0) / rm, (g.axes[3] || 0) / rm]; } }
    else if (d.rs && !w.rs && now >= (d.flickAt || 0)) { d.flickAt = now + FLICK.gap; d.flick = [0, 0]; }
    BTN.forEach(b => d.hit[b] = d[b] && !w[b]);
  }
};
const FLICK = FNT.FLICK = { push: .7, rest: .3, gap: .3 };     // how far the right stick must go, how far back it must come, and the least seconds between two flicks
window.addEventListener('blur', () => { for (const d of FNT.devices()) d.armed = false; });   // after the window loses focus the stick must return to the middle first
FNT.rumble = function (dev, strong, ms) {
  try { if (!dev || dev.id === 'kb') return; const g = navigator.getGamepads()[+dev.id.slice(2)]; if (g && g.vibrationActuator) g.vibrationActuator.playEffect('dual-rumble', { duration: ms || 200, strongMagnitude: strong, weakMagnitude: strong * .6 }); } catch (e) { }
};
FNT.clearHits = function () { for (const d of FNT.devices()) { for (const b in d.hit) d.hit[b] = false; d.flick = null; } };
})();

/* The camera controls: turning the view, zooming and recentring, from every kind of input.
   Keys:      N / M (or [ / ]) turn, B (or Home) recentre, - / + zoom
   Mouse:     drag on the picture turns, wheel zooms, double click recentres
   Touch:     drag on the picture (anywhere that is not the stick or a button) turns, pinch zooms,
              double tap or the camera button recentres
   Gamepad:   right stick left/right turns, up/down zooms; R3 or Back/Select recentres; LT / RT zoom
   Phone pad: its right stick ("Look") and Select ("Centre"), which arrive as a normal gamepad
   A level reads R.cam.take(dt) once a frame. Levels with a fixed view only use the zoom. */
(function () {
  "use strict";
  const R = window.R, S = R.S;
  const ZMIN = 0.7, ZMAX = 1.5;
  const C = R.cam = { zmin: ZMIN, zmax: ZMAX, dragging: false };
  if (!(S.opts.zoom >= ZMIN && S.opts.zoom <= ZMAX)) S.opts.zoom = 1;
  C.zoom = S.opts.zoom;
  let dragYaw = 0, zoomStep = 0, wantCentre = false, saveT = 0;
  const keys = {};
  const active = () => !!(R.G && R.G.mode && R.G.mode.gl && !R.paused && !document.querySelector(".scr.on"));
  const turns = () => active() && !!R.G.mode.turn;
  C.setZoom = function (z, quiet) {
    z = R.clamp(z, ZMIN, ZMAX); if (z === C.zoom) return; C.zoom = S.opts.zoom = Math.round(z * 100) / 100;
    if (!quiet) saveT = 0.6;
  };
  C.zoomName = function () { return C.zoom < 0.86 ? "close" : C.zoom > 1.2 ? "far" : "normal"; };
  C.nextZoom = function () { const z = C.zoom < 0.86 ? 1 : C.zoom > 1.2 ? 0.75 : 1.4; C.setZoom(z, true); R.save(); };
  C.centre = function () { wantCentre = true; };

  addEventListener("keydown", function (e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    keys[e.code] = true;
    if ((e.code === "KeyB" || e.code === "Home") && !e.repeat && turns()) wantCentre = true;
  });
  addEventListener("keyup", function (e) { keys[e.code] = false; });
  addEventListener("blur", function () { for (const k in keys) keys[k] = false; });

  /* pointers on the picture: one finger or the mouse turns, two fingers pinch */
  const pts = new Map(); let pinch = 0, lastTap = 0, lastTapX = 0, lastTapY = 0;
  const turned = () => document.documentElement.classList.contains("turn");
  const onPicture = e => e.target && e.target.tagName === "CANVAS";
  function down(e) {
    if (!active() || !onPicture(e)) return;
    if (e.pointerType === "mouse" && e.button > 2) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() });
    if (pts.size === 2) { const p = Array.from(pts.values()); pinch = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }
    C.dragging = true;
  }
  function move(e) {
    const p = pts.get(e.pointerId); if (!p) return;
    let dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pts.size >= 2) {
      const q = Array.from(pts.values()), d = Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y);
      if (pinch > 10 && d > 10) C.setZoom(C.zoom * pinch / d); pinch = d; return;
    }
    if (turned()) dx = dy;
    if (turns()) dragYaw -= dx / Math.max(320, R.G.fw || innerWidth) * 4.4;
  }
  function up(e) {
    const p = pts.get(e.pointerId); if (!p) return; pts.delete(e.pointerId); if (!pts.size) C.dragging = false;
    const now = performance.now(), still = Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 12 && now - p.t < 300;
    if (still && e.pointerType !== "mouse") {     // double tap
      if (now - lastTap < 380 && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 60 && turns()) { wantCentre = true; lastTap = 0; } else { lastTap = now; lastTapX = e.clientX; lastTapY = e.clientY; }
    }
  }
  addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  addEventListener("dblclick", function (e) { if (turns() && onPicture(e)) wantCentre = true; });
  addEventListener("contextmenu", function (e) { if (active() && onPicture(e)) e.preventDefault(); });
  addEventListener("wheel", function (e) { if (!active()) return; zoomStep += e.deltaY > 0 ? 1 : -1; e.preventDefault(); }, { passive: false });

  const padHeld = {};
  // once a frame: how far to turn (radians), and whether to recentre. Zoom changes are applied here.
  C.take = function (dt) {
    const out = { yaw: 0, centre: false, used: false };
    let turn = (keys.KeyN || keys.BracketLeft ? 1 : 0) - (keys.KeyM || keys.BracketRight ? 1 : 0);
    let zr = (keys.Equal || keys.NumpadAdd ? -1 : 0) + (keys.Minus || keys.NumpadSubtract ? 1 : 0);
    R.pads().forEach(function (p, i) {
      const ax = p.axes[2] || 0, ay = p.axes[3] || 0, B = k => !!(p.buttons[k] && p.buttons[k].pressed);
      if (Math.abs(ax) > 0.25 && Math.abs(ax) >= Math.abs(ay) * 0.8) turn -= ax * Math.abs(ax);
      else if (Math.abs(ay) > 0.6) zr += ay * 0.8;
      if (B(6)) zr += 1; if (B(7)) zr -= 1;
      const c = B(11) || B(8); if (c && !padHeld[i]) wantCentre = true; padHeld[i] = c;
    });
    if (zoomStep) { C.setZoom(C.zoom * Math.pow(1.09, R.clamp(zoomStep, -3, 3))); zoomStep = 0; }
    if (zr) C.setZoom(C.zoom * Math.pow(2.2, R.clamp(zr, -1, 1) * dt));
    if (saveT > 0) { saveT -= dt; if (saveT <= 0) R.save(); }
    out.yaw = R.clamp(turn, -1, 1) * 2.4 * dt + dragYaw; dragYaw = 0;
    out.used = out.yaw !== 0;
    if (wantCentre) { out.centre = true; wantCentre = false; }
    return out;
  };
  C.reset = function () { dragYaw = 0; zoomStep = 0; wantCentre = false; pts.clear(); C.dragging = false; };
})();

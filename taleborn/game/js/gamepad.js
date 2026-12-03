// Controller support (Xbox, PlayStation, Switch Pro and most USB/Bluetooth pads) through the browser Gamepad API.
// Buttons press the same game keys as the keyboard, so every menu, battle and map works with a controller.
//   D-pad or left stick = move / pick   A (Cross) = pick / talk   B (Circle) = back
//   Start (Options) or Y (Triangle) = menu   hold X (Square) or a trigger/bumper = run   Select (Share/View) = running on/off
// When a name has to be typed, an on-screen letter board appears for the controller.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  if (!navigator.getGamepads) return;

  // standard mapping button numbers
  const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, SELECT: 8, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
  const DEAD = 0.5;
  const REPEAT_DELAY = 380, REPEAT_EVERY = 110; // ms, for holding a direction in menus
  const mine = {};         // game keys this controller is holding right now
  const prevBtn = [];      // last frame's button state, per pad
  let autoRun = false;
  let dirHeld = null, dirSince = 0, dirLast = 0;
  let waitRelease = false; // after the letter board closes, ignore buttons until they are let go
  TB.padActive = false;    // true once a controller has been used

  const pressed = (pad, i) => { const b = pad.buttons[i]; return !!b && (b.pressed || b.value > 0.5); };

  function hold(k, on) {
    if (on && !mine[k]) { mine[k] = true; TB.press(k); }
    else if (!on && mine[k]) { mine[k] = false; TB.release(k); }
  }

  function toast(msg) {
    let t = document.getElementById("pad-toast");
    if (!t) {
      t = document.createElement("div"); t.id = "pad-toast";
      t.style.cssText = "position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:60;background:#3a2a48;color:#fff;" +
        "font:700 16px Nunito,'Trebuchet MS',sans-serif;padding:8px 18px;border-radius:20px;opacity:0;transition:opacity .3s;pointer-events:none";
      document.body.appendChild(t);
    }
    t.textContent = msg; t.style.opacity = "1";
    clearTimeout(t._h); t._h = setTimeout(() => { t.style.opacity = "0"; }, 2600);
  }
  window.addEventListener("gamepadconnected", (e) => toast("Controller connected: " + (e.gamepad.id.split("(")[0].trim() || "gamepad")));
  window.addEventListener("gamepaddisconnected", () => {
    for (const k of Object.keys(mine)) hold(k, false);
    toast("Controller disconnected");
  });

  // ---------- on-screen letter board for typing names ----------
  const ROWS = ["ABCDEFGHIJ", "KLMNOPQRST", "UVWXYZ-' ", "0123456789", ["DEL", "SPACE", "DONE"]];
  let board = null, bx = 0, by = 0, boardFor = null;
  function rowLen(r) { return typeof ROWS[r] === "string" ? ROWS[r].length : ROWS[r].length; }
  function cellAt(r, c) { return typeof ROWS[r] === "string" ? ROWS[r][c] : ROWS[r][c]; }
  function buildBoard() {
    board = document.createElement("div"); board.id = "pad-board";
    board.style.cssText = "position:fixed;left:50%;bottom:4vh;transform:translateX(-50%);z-index:55;background:#fffaf2;border:4px solid #3a2a48;" +
      "border-radius:18px;padding:12px;font:800 20px Nunito,'Trebuchet MS',sans-serif;color:#3a2a48;box-shadow:0 8px 30px rgba(0,0,0,.4)";
    document.body.appendChild(board);
  }
  function drawBoard() {
    let html = "";
    ROWS.forEach((row, r) => {
      html += '<div style="display:flex;gap:6px;justify-content:center;margin:4px 0">';
      for (let c = 0; c < rowLen(r); c++) {
        let label = cellAt(r, c); if (label === " ") label = "␣";
        const on = r === by && c === bx;
        const wide = typeof row !== "string";
        html += '<div style="min-width:' + (wide ? 110 : 40) + 'px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:10px;' +
          "border:3px solid " + (on ? "#e0507a" : "#d8cce0") + ";background:" + (on ? "#3a2a48" : "#fff") + ";color:" + (on ? "#fff" : "#3a2a48") + '">' + label + "</div>";
      }
      html += "</div>";
    });
    html += '<div style="text-align:center;font-size:14px;color:#7a6a88;margin-top:6px">A types · B deletes · Start is done</div>';
    board.innerHTML = html;
  }
  function boardKey(k) {
    if (k === "up") { by = (by + ROWS.length - 1) % ROWS.length; bx = Math.min(bx, rowLen(by) - 1); }
    else if (k === "down") { by = (by + 1) % ROWS.length; bx = Math.min(bx, rowLen(by) - 1); }
    else if (k === "left") bx = (bx + rowLen(by) - 1) % rowLen(by);
    else if (k === "right") bx = (bx + 1) % rowLen(by);
    else if (k === "ok") {
      const v = cellAt(by, bx);
      if (v === "DEL") TB.textInput({ key: "Backspace" });
      else if (v === "DONE") { TB.textInput({ key: "Enter" }); return; }
      else TB.textInput({ key: v === "SPACE" ? " " : v });
    }
    else if (k === "back") TB.textInput({ key: "Backspace" });
    else if (k === "done") { TB.textInput({ key: "Enter" }); return; }
    if (board) drawBoard();
  }
  function syncBoard() {
    // the phone build has its own name box with the phone keyboard
    const want = TB.padActive && TB.textInput && !TB.handheld;
    if (want && boardFor !== TB.textInput) {
      boardFor = TB.textInput; bx = 0; by = 0;
      if (!board) buildBoard();
      board.style.display = ""; drawBoard();
    } else if (!want && board && board.style.display !== "none") { board.style.display = "none"; boardFor = null; waitRelease = true; }
  }

  // ---------- every frame: read the controllers ----------
  function poll(now) {
    requestAnimationFrame(poll);
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let up = false, down = false, left = false, right = false, run = false;
    const edges = [];
    let any = false;
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      any = true;
      const ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
      // stick: pick the stronger axis so diagonals don't fight
      if (Math.abs(ax) > DEAD || Math.abs(ay) > DEAD) {
        if (Math.abs(ax) > Math.abs(ay)) { if (ax < 0) left = true; else right = true; }
        else { if (ay < 0) up = true; else down = true; }
      }
      if (pressed(pad, BTN.UP)) up = true;
      if (pressed(pad, BTN.DOWN)) down = true;
      if (pressed(pad, BTN.LEFT)) left = true;
      if (pressed(pad, BTN.RIGHT)) right = true;
      if (pressed(pad, BTN.X) || pressed(pad, BTN.LB) || pressed(pad, BTN.RB) || pressed(pad, BTN.LT) || pressed(pad, BTN.RT)) run = true;
      const prev = prevBtn[pad.index] || [];
      const cur = pad.buttons.map((_, i) => pressed(pad, i));
      for (let i = 0; i < cur.length; i++) if (cur[i] && !prev[i]) edges.push(i);
      prevBtn[pad.index] = cur;
      if (edges.length || up || down || left || right) TB.padActive = true;
    }
    if (!any) return;

    // one direction at a time, like the arrow keys
    const dir = up ? "up" : down ? "down" : left ? "left" : right ? "right" : null;

    // typing a name: the board takes the controller
    syncBoard();
    if (board && boardFor && board.style.display !== "none") {
      for (const k of ["up", "down", "left", "right", "ok", "back", "menu", "run"]) hold(k, false);
      if (dir && dir !== dirHeld) { dirHeld = dir; dirSince = now; dirLast = now; boardKey(dir); }
      else if (dir && now - dirSince > REPEAT_DELAY && now - dirLast > REPEAT_EVERY) { dirLast = now; boardKey(dir); }
      else if (!dir) dirHeld = null;
      for (const i of edges) {
        if (!TB.textInput) break;
        if (i === BTN.A) boardKey("ok");
        else if (i === BTN.B || i === BTN.Y) boardKey("back");
        else if (i === BTN.START) boardKey("done");
      }
      return;
    }

    // directions: held for walking, repeated while held so long menus scroll
    for (const d of ["up", "down", "left", "right"]) hold(d, d === dir);
    if (dir && dir !== dirHeld) { dirHeld = dir; dirSince = now; dirLast = now; }
    else if (dir && now - dirSince > REPEAT_DELAY && now - dirLast > REPEAT_EVERY) {
      dirLast = now; TB.release(dir); TB.press(dir); mine[dir] = true;
    } else if (!dir) dirHeld = null;

    // buttons
    let ok = false, back = false, menu = false;
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      if (pressed(pad, BTN.A)) ok = true;
      if (pressed(pad, BTN.B)) back = true;
      if (pressed(pad, BTN.START) || pressed(pad, BTN.Y)) menu = true;
    }
    if (waitRelease) { if (ok || back || menu) ok = back = menu = false; else waitRelease = false; }
    hold("ok", ok); hold("back", back); hold("menu", menu);
    if (edges.includes(BTN.SELECT)) { autoRun = !autoRun; toast(autoRun ? "Running: ON" : "Running: OFF"); }
    hold("run", run || autoRun);
  }
  requestAnimationFrame(poll);

  // the walking tip in the story names controller buttons when a controller is in use
  const say = TB.say;
  if (say) {
    const swap = (m) => !TB.padActive || TB.handheld || typeof m !== "string" ? m : m
      .replace("(Tip: walk with the arrow keys or WASD. Z, Space or Enter to talk. Esc opens the menu. Hold Shift to run.)",
        "(Tip: walk with the D-pad or left stick. Press A to talk and B to go back. Start opens the menu. Hold X to run, or press Select to keep running on.)")
      .replace("press Z to", "press A to");
    TB.say = function (speaker, msg) { return msg === undefined ? say(swap(speaker)) : say(speaker, swap(msg)); };
  }
})(window.TB);

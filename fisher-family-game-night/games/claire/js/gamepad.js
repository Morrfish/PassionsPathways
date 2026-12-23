// Claire's World: the whole game with a game controller (browser Gamepad API). Adapted from the older library's gamepad.js.
//  - Menus, pop-ups, pause: d-pad or left stick moves a highlight ring from button to button. A picks, B goes back, Start pauses.
//  - Softball: A swings / throws / stops the meter, the stick aims, X and Y change the pitch.
//  - Art studio and salon: the left stick moves a pointer, hold A to draw / rub / tap, the d-pad hops to the buttons,
//    LB and RB change the tool, X steps through the colors or choices, B is undo in the studio, Y is the Done button.
// Standard buttons: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 9 Start, 12-15 d-pad up/down/left/right.
(function () {
  "use strict";
  if (!navigator.getGamepads) return;
  var $ = CW.$, DEAD = .25;
  var on = false, focus = null, lastLayer = null, cx = 0, cy = 0, prev = [], navDir = -1, navT = 0, downEl = null, last = 0, mode = "menu", hintKey = "";
  var CURSOR = { art: 1, salon: 1 };

  var css = document.createElement("style");
  css.textContent = "#padRing{position:fixed;left:0;top:0;pointer-events:none;z-index:9998;border:4px solid #ffd23f;border-radius:16px;box-shadow:0 0 0 3px #23314a,0 0 16px 4px rgba(255,210,63,.75);display:none;box-sizing:border-box}" +
    "#padDot{position:fixed;left:0;top:0;width:30px;height:30px;margin:-15px 0 0 -15px;pointer-events:none;z-index:9999;border-radius:50%;border:3px solid #fff;background:rgba(255,62,143,.6);box-shadow:0 0 0 2px #23314a;display:none;box-sizing:border-box}" +
    "#padDot.dn{transform:scale(.72);background:rgba(255,62,143,.95)}#padDot:after{content:'';position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:#23314a}" +
    "#padHint{position:fixed;left:50%;bottom:calc(4px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9997;pointer-events:none;display:none;max-width:96vw;background:rgba(35,49,74,.9);color:#fff;font:700 12px/1.5 system-ui,sans-serif;padding:3px 10px;border-radius:12px;text-align:center;transition:opacity .5s}#padHint span{display:inline-block;white-space:nowrap}" +
    "#padHint b{display:inline-block;min-width:1.5em;height:1.5em;line-height:1.5em;border-radius:1em;padding:0 .3em;margin:0 .15em 0 .5em;color:#fff;background:#555;font-weight:800;box-sizing:border-box}" +
    "#padHint b.a{background:#2fae62}#padHint b.b{background:#e0332f}#padHint b.x{background:#2f6fe8}#padHint b.y{background:#e8a800}" +
    "html.pad #padHint{display:block}html.pad #sbHint{visibility:hidden}";
  document.head.appendChild(css);
  var ring = document.createElement("div"); ring.id = "padRing"; document.body.appendChild(ring);
  var dot = document.createElement("div"); dot.id = "padDot"; document.body.appendChild(dot);
  var hintEl = document.createElement("div"); hintEl.id = "padHint"; hintEl.setAttribute("aria-hidden", "true"); document.body.appendChild(hintEl);
  var G = { a: '<b class="a">A</b>', b: '<b class="b">B</b>', x: '<b class="x">X</b>', y: '<b class="y">Y</b>', k: function (t) { return "<b>" + t + "</b>"; } };
  function sg(g, t) { return "<span>" + g + t + "</span>"; }
  var HINTS = {
    menu: sg(G.k("D-pad"), "move") + sg(G.a, "pick") + sg(G.b, "back"),
    title: sg(G.k("D-pad"), "move") + sg(G.a, "pick") + sg(G.k("Start"), "play"),
    pause: sg(G.k("D-pad"), "move") + sg(G.a, "pick") + sg(G.b, "keep playing"),
    bat: sg(G.a, "swing") + sg(G.k("Stick"), "hold left or right to aim") + sg(G.k("Start"), "pause"),
    choose: sg(G.x + G.y, "change the pitch") + sg(G.k("Stick"), "aim") + sg(G.a, "wind up"),
    meter: sg(G.a, "let go in the green!"),
    pick2: sg(G.k("D-pad"), "choose a secret pitch") + sg(G.a, "throw it"),
    watch: sg(G.k("Start"), "pause"),
    art: sg(G.k("Stick"), "move") + sg(G.a, "draw") + sg(G.k("LB") + G.k("RB"), "tool") + sg(G.x, "color") + sg(G.b, "undo") + sg(G.y, "done"),
    salon: sg(G.k("Stick"), "move") + sg(G.a, "rub or tap") + sg(G.k("LB") + G.k("RB"), "tool") + sg(G.x, "next choice") + sg(G.y, "done")
  };
  // softball prompts stay up; the others show for a few seconds each time they change, so they never sit on top of the buttons
  var hintT = 0;
  function hint(k) {
    if (k === hintKey) return; hintKey = k; hintEl.innerHTML = HINTS[k] || HINTS.menu; hintEl.style.opacity = "1"; clearTimeout(hintT);
    if (!/^(bat|choose|meter|watch|pick2)$/.test(k)) hintT = setTimeout(function () { hintEl.style.opacity = "0"; }, 6000);
  }
  // ----- which buttons can be reached right now -----
  function layer() {
    var o = document.querySelector(".ov.on"); if (o) return o;
    var g = $("galView"); if (CW.screen() === "gallery" && g && !g.hidden) return g;
    return $("scr-" + CW.screen());
  }
  function seen(el) { return el.getClientRects().length > 0 && !el.closest("[hidden]") && getComputedStyle(el).visibility !== "hidden"; }
  function cands(L) { var l = L.querySelectorAll("button:not([disabled]), a[href]"), out = []; for (var i = 0; i < l.length; i++) if (seen(l[i])) out.push(l[i]); return out; }
  function mid(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function setFocus(el, quiet) {
    focus = el; if (!el) return;
    if (el.scrollIntoView) el.scrollIntoView({ block: "nearest", inline: "nearest" });
    var m = mid(el); cx = m[0]; cy = m[1]; if (!quiet) CW.sfx("tap");
  }
  function firstFocus(L) { var c = cands(L); if (!c.length) return null; for (var i = 0; i < c.length; i++) if (/\bbig\b/.test(c[i].className) && !/\bback\b/.test(c[i].className)) return c[i]; for (i = 0; i < c.length; i++) if (!/\bback\b|menu-btn/.test(c[i].className)) return c[i]; return c[0]; }
  // d: 0 up, 1 down, 2 left, 3 right. From (px,py) to the nearest button that way.
  function hop(L, d, px, py, skip) {
    var vx = d === 2 ? -1 : d === 3 ? 1 : 0, vy = d === 0 ? -1 : d === 1 ? 1 : 0, c = cands(L), best = null, bs = 1e9;
    for (var i = 0; i < c.length; i++) { if (c[i] === skip) continue; var r = c[i].getBoundingClientRect();
      // measure to the nearest point of the button, so wide and tall buttons are fair
      var qx = Math.max(r.left, Math.min(r.right, px)), qy = Math.max(r.top, Math.min(r.bottom, py)), m = mid(c[i]);
      var ax = (vx ? m[0] : qx) - px, ay = (vy ? m[1] : qy) - py, along = ax * vx + ay * vy, across = Math.abs(ax * vy) + Math.abs(ay * vx);
      if (along < 4 || across > along * 2.6) continue; var sc = along + across * 2.4; if (sc < bs) { bs = sc; best = c[i]; } }
    return best;
  }
  function back(L) {
    if (L.id === "ovPause") { CW.pause(false); return; }
    var b = L.querySelector("[data-padback]") || (L.id === "galView" ? $("gvClose") : null) || L.querySelector("button.back");
    if (b && !b.disabled && seen(b)) { b.click(); return; }
    if (CW.screen() === "room" && !L.classList.contains("ov")) CW.show("title");
  }

  // ----- pretend finger (studio and salon) and pretend keys (softball) -----
  function ptr(type, el, pressed) {
    try { el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, view: window, clientX: cx, clientY: cy, pointerId: 77, pointerType: "mouse", isPrimary: true, button: type === "pointermove" ? -1 : 0, buttons: pressed ? 1 : 0 })); } catch (e) {}
  }
  function isCanvasSpot(el) { return el && (el.tagName === "CANVAS" || (el.closest && el.closest("#paperWrap"))); }
  function release() { if (downEl) { ptr("pointerup", downEl, false); downEl = null; dot.classList.remove("dn"); } }
  function key(k) { window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); }
  function cycle(sel, step) { // press the button after the selected one in a row of choices
    var box = document.querySelector(sel); if (!box) return; var c = cands(box); if (!c.length) return;
    var i = -1; for (var k = 0; k < c.length; k++) if (/\bsel\b/.test(c[k].className)) i = k;
    var n = c[(i + step + c.length) % c.length]; n.click(); if (n.scrollIntoView) n.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function pad() { var l = navigator.getGamepads(), best = null; for (var i = 0; i < l.length; i++) { var p = l[i]; if (p && p.connected !== false && p.buttons && p.buttons.length) { if (p.mapping === "standard") return p; best = best || p; } } return best; }
  function show(v) { on = v; document.documentElement.classList.toggle("pad", v); CW.padOn = v; if (!v) { ring.style.display = dot.style.display = "none"; release(); } }
  // a real finger or mouse takes over until the controller is touched again
  ["pointerdown", "touchstart", "mousedown"].forEach(function (ev) { window.addEventListener(ev, function (e) { if (e.isTrusted && on) show(false); }, true); });

  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    var p = document.hidden ? null : pad(); if (!p) { if (on) show(false); prev = []; return; }
    var B = [], i, any = false; for (i = 0; i < 16; i++) { var b = p.buttons[i]; B[i] = !!(b && (b.pressed || b.value > .5)); if (B[i]) any = true; }
    var lx = p.axes[0] || 0, ly = p.axes[1] || 0, ry = p.axes[3] || 0, mag = Math.hypot(lx, ly);
    if (mag < DEAD) { lx = ly = 0; mag = 0; } else any = true;
    if (Math.abs(ry) < DEAD) ry = 0;
    function edge(n) { return B[n] && !prev[n]; }
    if (!on) { if (!any) { prev = B; return; } show(true); focus = null; prev = B.slice(); if (B[0] || B[1] || B[9]) return; }   // the first press only wakes the controller up
    var L = layer(), scr = CW.screen(), ov = L.classList.contains("ov") || L.id === "galView";
    var sb = scr === "softball" && !ov ? (CW.sbDebug && CW.sbDebug().G) : null;
    var m = sb && sb.phase !== "over" ? "keys" : CURSOR[scr] && !ov ? "cursor" : "menu";
    if (m !== mode || L !== lastLayer) { release(); if (m === "cursor" && mode !== "cursor") { var cvs = L.querySelector(".paper-wrap, #salCanvas"), r0 = cvs && cvs.getBoundingClientRect(); if (r0) { cx = r0.left + r0.width / 2; cy = r0.top + r0.height / 2; } } mode = m; lastLayer = L; focus = null; navDir = -1; }
    // direction with auto-repeat: d-pad always, the stick too wherever it is not busy moving the pointer or aiming
    var d = B[12] ? 0 : B[13] ? 1 : B[14] ? 2 : B[15] ? 3 : -1;
    if (d < 0 && m !== "cursor" && mag > .55) d = Math.abs(lx) > Math.abs(ly) ? (lx < 0 ? 2 : 3) : (ly < 0 ? 0 : 1);
    var go = false; if (d < 0) navDir = -1; else if (d !== navDir) { navDir = d; navT = .36; go = true; } else { navT -= dt; if (navT <= 0) { navT = .15; go = true; } }

    if (m === "keys") {
      ring.style.display = dot.style.display = "none";
      if (edge(9)) CW.pause(true);
      else if (!CW.paused) {
        if (sb.phase === "pick2") { hint("pick2"); if (go && d > 1) key(d === 2 ? "ArrowLeft" : "ArrowRight"); if (edge(0)) key("Enter"); }
        else if (sb.half === "bat") { hint(sb.phase === "wait" || sb.phase === "throw" || sb.phase === "pitch" ? "bat" : "bat"); if (edge(0) || edge(2) || edge(7)) key(lx < -.45 ? "ArrowLeft" : lx > .45 ? "ArrowRight" : " "); }
        else if (sb.phase === "choose") { hint("choose"); if (go) key(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"][d]);
          if (edge(2) || edge(4)) key(String((sb.pitchSel + 4) % 5 + 1)); if (edge(3) || edge(5)) key(String((sb.pitchSel + 1) % 5 + 1)); if (edge(0)) key(" "); }
        else if (sb.phase === "meter") { hint("meter"); if (edge(0) || edge(2) || edge(7)) key(" "); }
        else hint("watch");
      }
    } else if (m === "menu") {
      dot.style.display = "none"; hint(L.id === "ovPause" ? "pause" : scr === "title" && !ov ? "title" : "menu");
      if (!focus || !focus.isConnected || !L.contains(focus) || focus.disabled || !seen(focus)) setFocus(firstFocus(L), true);
      if (go && focus) { var mm = mid(focus), n = hop(L, d, mm[0], mm[1], focus); if (n) setFocus(n); }
      if (ry) { var sc = focus && focus.closest(".gal-scroll, .panel, .ovbox, .lvlist"); if (sc) sc.scrollTop += ry * 700 * dt; }
      if (edge(0) && focus) focus.click();
      else if (edge(1)) back(L);
      else if (edge(9)) { if (L.id === "ovPause") CW.pause(false); else if (scr === "title" && !ov) $("btnPlay").click(); else if (focus) focus.click(); }
      if (focus && focus.isConnected && seen(focus)) { var r = focus.getBoundingClientRect(); ring.style.display = "block"; ring.style.transform = "translate(" + (r.left - 5) + "px," + (r.top - 5) + "px)"; ring.style.width = r.width + 10 + "px"; ring.style.height = r.height + 10 + "px"; }
      else ring.style.display = "none";
    } else {
      hint(scr);
      if (mag) { var sp = Math.min(Math.min(innerWidth, innerHeight) * .9, 620) * dt * (.25 + .75 * Math.min(1, mag)) / Math.max(mag, .001); cx = Math.max(2, Math.min(innerWidth - 2, cx + lx * sp)); cy = Math.max(2, Math.min(innerHeight - 2, cy + ly * sp)); if (downEl) ptr("pointermove", downEl, true); }
      if (go && !downEl) { var h = hop(L, d, cx, cy, null); if (h) { var hm = mid(h); cx = hm[0]; cy = hm[1]; if (h.scrollIntoView) h.scrollIntoView({ block: "nearest", inline: "nearest" }); hm = mid(h); cx = hm[0]; cy = hm[1]; CW.sfx("tap"); } }
      var under = document.elementFromPoint(cx, cy), btn = under && under.closest ? under.closest("button, a[href]") : null;
      if (edge(0)) { if (isCanvasSpot(under)) { downEl = under; dot.classList.add("dn"); ptr("pointerdown", downEl, true); } else if (btn && !btn.disabled) btn.click(); }
      else if (!B[0] && prev[0]) release();
      if (edge(9)) { release(); CW.pause(true); }
      else if (!downEl) {
        if (edge(5)) cycle(scr === "art" ? "#artTools" : "#salTools", 1); if (edge(4)) cycle(scr === "art" ? "#artTools" : "#salTools", -1);
        if (edge(2)) cycle(scr === "art" ? "#artColors" : "#salOpts", 1);
        if (edge(1) && scr === "art") $("artUndo").click();
        if (edge(3)) $(scr === "art" ? "artDone" : "salDone").click();
      }
      dot.style.display = "block"; dot.style.left = cx + "px"; dot.style.top = cy + "px";
      if (btn && !downEl) { var rb = btn.getBoundingClientRect(); ring.style.display = "block"; ring.style.transform = "translate(" + (rb.left - 5) + "px," + (rb.top - 5) + "px)"; ring.style.width = rb.width + 10 + "px"; ring.style.height = rb.height + 10 + "px"; } else ring.style.display = "none";
    }
    prev = B;
  }
  window.addEventListener("blur", release);
  requestAnimationFrame(loop);
  // for tests: the d-pad presses that lead from the highlighted button to one whose name matches, and the buttons no path reaches
  function name(el) { return el.id || el.textContent.trim().slice(0, 30) || el.getAttribute("aria-label") || el.className; }
  function walk(from) {
    var L = layer(), seenEl = [from], path = [[]], q = 0;
    while (q < seenEl.length) { var el = seenEl[q], m = mid(el); for (var d = 0; d < 4; d++) { var n = hop(L, d, m[0], m[1], el); if (n && seenEl.indexOf(n) < 0) { seenEl.push(n); path.push(path[q].concat(d)); } } q++; }
    return { els: seenEl, path: path, all: cands(L) };
  }
  CW.padPath = function (re) { var w = walk(focus || firstFocus(layer())), r = new RegExp(re, "i"); for (var i = 0; i < w.els.length; i++) if (r.test(name(w.els[i]))) return w.path[i]; return null; };
  CW.padLost = function () { var st = focus || firstFocus(layer()); if (!st) return []; var w = walk(st); return w.all.filter(function (e) { return w.els.indexOf(e) < 0; }).map(name); };
  CW.padDebug = function () { return { on: on, mode: mode, focus: focus ? name(focus) : null, x: cx, y: cy, down: !!downEl, hint: hintKey }; };
})();

/* Smash Mode: the family's secret unlock. In this game it lets Uncle Courtnee grow into MEGA COURTNEE:
   twice as tall, green, in purple shorts, and nothing can hurt him.
   Unlocked by the library (it sets localStorage "mfg-smash" = "1"), or by typing the secret code in Options here.
   ?smash=1 turns it on for one visit without saving anything, ?smash=0 turns it off.
   Nothing of this file shows while Smash Mode is locked, except the "Secret code" button in Options.

   A level that can use it gives its mode object  smash: { toggle(): "" or a reason why not, active(): true/false, kind }.
   The 3D walking levels, dungeons and arenas grow him for real (grid.js); the side-on comic pages grow his picture
   (comic.js). Flying, driving, the stage acts and the versus games have no smash: the button is greyed there.

   The button:  keyboard Y or U  ·  controller: press the left stick in (L3)  ·  touch or mouse: the SMASH button
   phone pad: its own "Smash" key (it sends button 10, the same as L3). */
(function () {
  "use strict";
  const R = window.R, $ = R.$, $$ = R.$$, S = R.S, G = R.G;
  const CODE = "COURTNEESMASH", KEY = "mfg-smash";
  const SM = R.smash = { forced: R.q.get("smash") };
  SM.unlocked = function () {
    if (SM.forced === "1") return true; if (SM.forced === "0") return false;
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  };
  SM.tag = '<span class="smtag">SMASH</span>';
  SM.keyName = function () { return R.padSeen ? "L3" : R.isTouch ? "" : S.players === 2 ? "Y / U" : "Y"; };
  // the lines the Controls screen and the little help under the menus add once Smash Mode is open
  SM.help = ["Smash Mode " , "<b>Mega Courtnee:</b> press <b>Y</b> or <b>U</b> on the keyboard, press the <b>left stick in</b> on a controller, tap the <b>SMASH</b> button on a touch screen or the <b>Smash</b> key on a phone controller. Press again to shrink.",
    "Either player can call it. He is twice as tall, nothing hurts him, he smashes ink minions, bushes, pots, ink walls and cracked rocks by walking into them, pushes blocks without the fur suit and his hits count double. It works in the 3D walking levels, dungeons, arenas and the comic pages."];

  /* ---------- the button on the picture ---------- */
  const hud = $("#hud"), btn = R.el("button", "", '<b>SMASH</b><small></small>', hud); btn.id = "smashb"; btn.type = "button"; btn.setAttribute("aria-label", "Smash: Mega Courtnee"); btn.style.display = "none";
  btn.addEventListener("pointerdown", function (e) { e.preventDefault(); e.stopPropagation(); btn.blur(); SM.press(); });
  btn.addEventListener("click", function (e) { e.preventDefault(); btn.blur(); });
  let shown = "";
  function paint() {
    const m = G.mode, open = SM.unlocked() && !!m, sm = m && m.smash, on = !!(sm && sm.active());
    const side = m && !m.gl ? " r" : "";      // the flat (drawn) levels have their page title under the left corner: the button sits on the right there
    const st = !open ? "" : !sm ? "off" : on ? "on" : "ready", key = st + side + "|" + SM.keyName();
    if (key === shown) return; shown = key;
    btn.style.display = open ? "" : "none"; btn.className = st + side;
    btn.lastChild.textContent = !sm ? "not here" : on ? "shrink" + (SM.keyName() ? " · " + SM.keyName() : "") : SM.keyName() || "grow";
    btn.setAttribute("aria-disabled", sm ? "false" : "true");
  }
  SM.paint = paint;
  let pressT = 0;
  SM.press = function () {
    if (!SM.unlocked() || !G.mode || R.paused || document.querySelector(".scr.on")) return;
    const now = performance.now(); if (now - pressT < 350) return; pressT = now;
    const sm = G.mode.smash;
    if (!sm) { R.sfx("bad"); G.toast(G.mode.smashNo || "Mega Courtnee has no room to grow here"); return; }
    const why = sm.toggle(); if (why) { R.sfx("bad"); G.toast(why); }
    shown = "?"; paint();
  };
  // once a frame while a level runs: the keys and the controllers
  const keyDown = {}; let keyHit = false; const padHeld = {};
  addEventListener("keydown", function (e) { if (e.repeat || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; if ((e.code === "KeyY" || e.code === "KeyU") && !keyDown[e.code]) { keyDown[e.code] = true; keyHit = true; } });
  addEventListener("keyup", function (e) { keyDown[e.code] = false; });
  SM.tick = function () {
    paint();
    let hit = keyHit; keyHit = false;
    R.pads().forEach(function (p, i) { const d = !!(p.buttons[10] && p.buttons[10].pressed); if (d && !padHeld[i]) hit = true; padHeld[i] = d; });
    if (hit) SM.press();
  };

  /* ---------- unlocking ---------- */
  function phonePad() {      // the phone controller gets its own Smash key (button 10, the same as pressing the left stick in)
    if (!window.MackPad || !SM.unlocked()) return;
    try { MackPad.set({ pad: { sticks: 2, labels: { 1: "Hand", 4: "Swap", 5: "Swap", 8: "Centre", 9: "Pause", rs: "Look" }, extra: [{ b: 10, label: "Smash" }] } }); } catch (e) { }
  }
  SM.phonePad = phonePad;
  SM.tryCode = function (text) {
    if (String(text || "").toUpperCase().replace(/[^A-Z]/g, "") !== CODE) return false;
    try { localStorage.setItem(KEY, "1"); } catch (e) { }
    if (SM.forced === "0") SM.forced = null;
    phonePad(); shown = "?"; return true;
  };
  function mega() { return R.src("smash-mega") ? '<img class="smpic" src="' + R.src("smash-mega") + '" alt="">' : R.src("c-laugh") || R.src("c-stand") ? '<img class="smpic tint" src="' + (R.src("c-laugh") || R.src("c-stand")) + '" alt="">' : ""; }
  function scr(id, html) { let e = $("#" + id); if (!e) { e = R.el("div", "scr dim", "", $("#screens")); e.id = id; } e.className = "scr dim"; e.innerHTML = html; return e; }
  // the one-time banner (also shown right after the code is typed in)
  SM.banner = function (then) {
    S.smashSeen = 1; R.save();
    scr("smashwin", '<div class="panel smpanel">' + mega() + '<div class="smtxt"><h2>SMASH MODE UNLOCKED!</h2><p class="sub">Uncle Courtnee can now grow into <b>MEGA COURTNEE</b>: twice as tall, green, in purple shorts, and nothing can hurt him.</p>' +
      '<p class="sub">In a level, press <b>Y</b> (keyboard), push the <b>left stick in</b> (controller) or tap ' + SM.tag + ' (touch screen, phone controller). Press again to shrink. Either player can call it.</p>' +
      '<button class="btn fx" data-first data-back id="smOk">Smash!</button></div></div>');
    $("#smOk").onclick = function () { $("#smashwin").classList.remove("on"); then(); };
    G.show("smashwin"); R.sfx("grow");
  };
  SM.wantBanner = function () { let real = false; try { real = localStorage.getItem(KEY) === "1"; } catch (e) { } return real && SM.forced !== "0" && !S.smashSeen; };

  /* ---------- Options > Secret code: letters to pick with a stick, a finger or the mouse, or just type ---------- */
  let typed = "", onKey = null;
  SM.codeScreen = function (back) {
    typed = "";
    const rows = ["ABCDEFGHI", "JKLMNOPQR", "STUVWXYZ "];
    const leave = function (fn) { R.typing = false; if (onKey) { removeEventListener("keydown", onKey, true); onKey = null; } fn(); };
    const open = SM.unlocked();
    scr("smashcode", '<button class="btn sm alt back fx" data-back id="scBack">← Back</button><h2>Secret code</h2>' +
      '<p class="sub">' + (open ? "Smash Mode is already open " + SM.tag + ". You can still type codes here." : "Somebody in the family library knows a secret code. Type it here, or pick the letters.") + '</p>' +
      '<div id="scField" aria-live="polite"></div><div id="scKeys">' + rows.map(r => r.split("").map(c => '<button class="btn sm alt fx" data-c="' + c + '"' + (c === "C" ? " data-first" : "") + ">" + (c === " " ? "␣" : c) + "</button>").join("")).join("") + "</div>" +
      '<div class="row"><button class="btn sm alt fx" id="scDel">⌫ Rub out</button><button class="btn fx" id="scGo">Try the code</button></div>');
    const field = $("#scField"), show = function (msg) { field.innerHTML = msg || (typed ? typed.replace(/ /g, "&nbsp;") : '<i>_ _ _ _ _ _ _ _</i>'); };
    const add = function (c) { if (typed.length < 20) typed += c; show(); }, del = function () { typed = typed.slice(0, -1); show(); };
    const go = function () {
      if (SM.tryCode(typed)) return leave(function () { $("#smashcode").classList.remove("on"); SM.banner(back); });
      R.sfx("bad"); typed = ""; show("<i>That is not it. Try again!</i>");
    };
    $$("#scKeys button").forEach(b => b.onclick = () => add(b.dataset.c));
    $("#scDel").onclick = del; $("#scGo").onclick = go; $("#scBack").onclick = () => leave(back);
    onKey = function (e) {
      if (!$("#smashcode") || !$("#smashcode").classList.contains("on")) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^Key[A-Z]$/.test(e.code)) { add(e.code.slice(3)); e.preventDefault(); }
      else if (e.code === "Space") { add(" "); e.preventDefault(); }
      else if (e.code === "Backspace") { del(); e.preventDefault(); }
      else if (e.code === "Enter" || e.code === "NumpadEnter") { go(); e.preventDefault(); }
    };
    addEventListener("keydown", onKey, true); R.typing = true;
    show(); G.show("smashcode");
  };

  phonePad();
})();

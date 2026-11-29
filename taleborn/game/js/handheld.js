// Handheld mode: a portrait "pocket console" layout for phones and the Android app.
// The game screen sits on top and touch controls sit below it:
//   D-pad = move · A = pick / talk · B = back · Start = menu · Select = running on/off
// Turns on by itself in the Android app and on touch-only devices.
// Add ?handheld=1 to the address to force it on, or ?handheld=0 to force it off.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const param = new URLSearchParams(location.search).get("handheld");
  const cap = window.Capacitor;
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const touchOnly = matchMedia("(pointer: coarse)").matches && !matchMedia("(hover: hover)").matches;
  TB.handheld = param === "1" || (param !== "0" && (native || touchOnly));
  if (!TB.handheld) return;

  // ---------- settings ----------
  const HKEY = "taleborn_haptics";
  let hapticsOn = true;
  try { hapticsOn = localStorage.getItem(HKEY) !== "0"; } catch (e) { /* no storage */ }
  let runOn = false;

  function buzz(strong) {
    if (!hapticsOn) return;
    const H = cap && cap.Plugins && cap.Plugins.Haptics;
    try {
      if (H && H.impact) H.impact({ style: strong ? "MEDIUM" : "LIGHT" });
      else if (navigator.vibrate) navigator.vibrate(strong ? 22 : 12);
    } catch (e) { /* no vibration on this device */ }
  }

  // ---------- page setup ----------
  const vp = document.querySelector('meta[name="viewport"]');
  if (vp) vp.content = "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover";
  document.documentElement.classList.add("hh-on");
  if (native) document.documentElement.classList.add("hh-native");

  const css = `
  html.hh-on, html.hh-on body { background: var(--hh-bg); }
  html.hh-on {
    --hh-bg: #15101c; --hh-shell: #d9d4e4; --hh-shell-edge: #b9b2c9; --hh-bezel: #3b3550;
    --hh-ink: #4d4566; --hh-btn: #7c2e56; --hh-btn-hi: #a4426f; --hh-pad: #2c2838; --hh-pill: #8f88a3;
  }
  html.hh-on body { display: block; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
    -webkit-tap-highlight-color: transparent; touch-action: none; }
  #hh { position: fixed; inset: 0; display: flex; flex-direction: column; background: var(--hh-shell);
    padding: max(env(safe-area-inset-top), 0px) max(env(safe-area-inset-right), 8px)
             max(env(safe-area-inset-bottom), 14px) max(env(safe-area-inset-left), 8px);
    box-sizing: border-box; font-family: "Nunito", "Trebuchet MS", sans-serif; color: var(--hh-ink); }
  #hh-bezel { background: var(--hh-bezel); border-radius: 0 0 26px 26px; padding: 3px 3px 10px;
    margin: 0 calc(-1 * max(env(safe-area-inset-right), 8px)) 0 calc(-1 * max(env(safe-area-inset-left), 8px));
    box-shadow: inset 0 2px 6px rgba(0,0,0,.45); flex: 0 0 auto; }
  #hh-led { display: inline-block; vertical-align: middle; margin-right: 8px; width: 8px; height: 8px; border-radius: 50%; background: #ff4d6a; box-shadow: 0 0 8px #ff4d6a; }
  #hh-screen { position: relative; background: #000; border-radius: 4px; overflow: hidden; display: flex;
    align-items: center; justify-content: center; aspect-ratio: 16 / 9; width: 100%; }
  #hh-screen canvas { display: block; }
  #hh-brand { text-align: left; font-weight: 900; font-style: italic; letter-spacing: 1px; margin: 10px 6px 0;
    font-size: 15px; color: var(--hh-ink); flex: 0 0 auto; }
  #hh-brand img { height: 30px; vertical-align: middle; }
  #hh-brand small { font-weight: 700; font-style: normal; letter-spacing: 3px; font-size: 10px; opacity: .7; margin-left: 6px; }
  #hh-controls { position: relative; flex: 1 1 auto; min-height: 0; display: grid;
    grid-template-columns: 1fr 1fr; grid-template-rows: 1fr auto; align-items: center; }
  #hh-dpad { --s: min(40vw, 30vh, 210px); width: var(--s); height: var(--s); position: relative; justify-self: center;
    touch-action: none; }
  #hh-dpad .arm { position: absolute; background: var(--hh-pad); border-radius: 6px; box-shadow: 0 4px 0 rgba(0,0,0,.35); }
  #hh-dpad .h { left: 0; right: 0; top: 33.3%; height: 33.4%; }
  #hh-dpad .v { top: 0; bottom: 0; left: 33.3%; width: 33.4%; }
  #hh-dpad .hub { position: absolute; left: 41%; top: 41%; width: 18%; height: 18%; border-radius: 50%;
    background: radial-gradient(circle at 40% 35%, #3d3850, #1f1c29); }
  #hh-dpad .tri { position: absolute; width: 0; height: 0; border: 7px solid transparent; opacity: .55; }
  #hh-dpad .tri.u { left: calc(50% - 7px); top: 8%; border-bottom-color: #9a93b0; }
  #hh-dpad .tri.d { left: calc(50% - 7px); bottom: 8%; border-top-color: #9a93b0; }
  #hh-dpad .tri.l { top: calc(50% - 7px); left: 8%; border-right-color: #9a93b0; }
  #hh-dpad .tri.r { top: calc(50% - 7px); right: 8%; border-left-color: #9a93b0; }
  #hh-dpad[data-dir=up] .tri.u, #hh-dpad[data-dir=down] .tri.d,
  #hh-dpad[data-dir=left] .tri.l, #hh-dpad[data-dir=right] .tri.r { opacity: 1; }
  #hh-dpad[data-dir] .arm { box-shadow: 0 2px 0 rgba(0,0,0,.35); }
  #hh-ab { --b: min(19vw, 14vh, 92px); position: relative; justify-self: center; width: calc(var(--b) * 2.25);
    height: calc(var(--b) * 1.9); transform: rotate(-25deg); }
  .hh-round { position: absolute; width: var(--b); height: var(--b); border-radius: 50%; border: 0; padding: 0;
    background: radial-gradient(circle at 38% 32%, var(--hh-btn-hi), var(--hh-btn)); box-shadow: 0 5px 0 rgba(0,0,0,.35);
    touch-action: none; }
  .hh-round span { position: absolute; left: 50%; bottom: calc(var(--b) * -0.42); transform: translateX(-50%);
    font-weight: 900; font-size: 15px; color: var(--hh-ink); }
  #hh-a { right: 0; top: 0; } #hh-b { left: 0; bottom: 0; }
  .hh-round.down, .hh-pill.down { transform: translateY(3px); box-shadow: 0 2px 0 rgba(0,0,0,.35); filter: brightness(1.1); }
  #hh-sys { grid-column: 1 / span 2; display: flex; justify-content: center; gap: 28px; padding: 6px 0 4px; }
  .hh-sysbtn { display: flex; flex-direction: column; align-items: center; gap: 6px; transform: rotate(-25deg); }
  .hh-pill { width: 58px; height: 16px; border-radius: 9px; border: 0; padding: 0; background: var(--hh-pill);
    box-shadow: 0 3px 0 rgba(0,0,0,.3); touch-action: none; }
  .hh-pill.lit { background: #e8b84a; box-shadow: 0 0 10px #e8b84a, 0 3px 0 rgba(0,0,0,.3); }
  .hh-sysbtn label { font-size: 10px; font-weight: 900; letter-spacing: 2px; }
  #hh-vib { position: absolute; right: 2px; bottom: 2px; font: 800 10px/1 inherit; letter-spacing: 1px; color: var(--hh-ink);
    background: transparent; border: 2px solid var(--hh-shell-edge); border-radius: 10px; padding: 5px 8px; opacity: .8; }
  #hh-name { position: fixed; left: 0; right: 0; bottom: 0; padding: 16px 16px max(env(safe-area-inset-bottom), 16px);
    background: #fffaf2; border-top: 4px solid #3a2a48; display: none; gap: 10px; z-index: 10; box-sizing: border-box; }
  #hh-name.show { display: flex; }
  #hh-name input { flex: 1; min-width: 0; font: 800 22px "Nunito", sans-serif; padding: 10px 12px; border: 3px solid #e0507a;
    border-radius: 12px; color: #2a2030; }
  #hh-name button { font: 900 18px "Nunito", sans-serif; padding: 0 18px; border: 0; border-radius: 12px; background: #3a2a48; color: #fff; }
  html.hh-native #hh { padding-top: max(env(safe-area-inset-top), var(--safe-area-inset-top, 0px), 30px); }
  /* phone turned sideways: controls on the left and right of the screen */
  @media (orientation: landscape) {
    #hh { flex-direction: row; align-items: center; gap: 12px; }
    #hh-main { flex: 1 1 auto; height: 100%; display: flex; flex-direction: column; justify-content: center; min-width: 0; }
    #hh-bezel { padding: 4px; border-radius: 12px; margin: 0; }
    #hh { padding-top: max(env(safe-area-inset-top), 8px); }
    #hh-screen { width: auto; height: calc(100vh - 66px); margin: 0 auto; max-width: 100%; }
    #hh-brand { display: none; }
    #hh-dpad { --s: min(26vw, 46vh, 200px); flex: 0 0 auto; }
    #hh-ab { --b: min(11vw, 20vh, 84px); flex: 0 0 auto; }
    #hh-sys { padding: 10px 0 0; }
    #hh-vib { position: fixed; right: 12px; bottom: 10px; }
  }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // ---------- build the console ----------
  const canvas = TB.canvas;
  const root = document.createElement("div"); root.id = "hh";
  root.innerHTML = `
    <div id="hh-main">
      <div id="hh-bezel">
                <div id="hh-screen"></div>
      </div>
      <div id="hh-brand"><span id="hh-led"></span><img src="../assets/logo/taleborn_logo_small.png" alt="Taleborn"><small>POCKET</small></div>
    </div>
    <div id="hh-controls">
      <div id="hh-dpad" aria-label="Direction pad">
        <div class="arm h"></div><div class="arm v"></div><div class="hub"></div>
        <div class="tri u"></div><div class="tri d"></div><div class="tri l"></div><div class="tri r"></div>
      </div>
      <div id="hh-ab">
        <button class="hh-round" id="hh-b" aria-label="B"><span>B</span></button>
        <button class="hh-round" id="hh-a" aria-label="A"><span>A</span></button>
      </div>
      <div id="hh-sys">
        <div class="hh-sysbtn"><button class="hh-pill" id="hh-select" aria-label="Select"></button><label>SELECT</label></div>
        <div class="hh-sysbtn"><button class="hh-pill" id="hh-start" aria-label="Start"></button><label>START</label></div>
      </div>
      <button id="hh-vib"></button>
    </div>
    <div id="hh-name"><input id="hh-name-in" maxlength="10" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button id="hh-name-ok">Done</button></div>`;
  document.body.appendChild(root);
  const screen = root.querySelector("#hh-screen");
  screen.appendChild(canvas);
  // portrait: screen on top, controls below. Landscape: d-pad | screen | A and B
  const q = (id) => root.querySelector(id);
  const mainBlock = q("#hh-main"), controls = q("#hh-controls");
  const dpadEl = q("#hh-dpad"), abEl = q("#hh-ab"), sysEl = q("#hh-sys"), vibEl = q("#hh-vib");
  function arrange() {
    if (matchMedia("(orientation: landscape)").matches) {
      root.insertBefore(dpadEl, mainBlock); root.insertBefore(abEl, controls);
      mainBlock.appendChild(sysEl); root.appendChild(vibEl); controls.style.display = "none";
    } else {
      controls.style.display = "";
      controls.append(dpadEl, abEl, sysEl, vibEl);
    }
  }

  TB.screenBox = () => ({ w: screen.clientWidth, h: screen.clientHeight });
  const refit = () => { arrange(); requestAnimationFrame(() => TB.fit && TB.fit()); };
  window.addEventListener("resize", refit);
  window.addEventListener("orientationchange", refit);
  if (window.ResizeObserver) new ResizeObserver(() => TB.fit && TB.fit()).observe(screen);
  arrange();
  if (TB.fit) TB.fit();

  // ---------- buttons ----------
  function holdButton(el, key, opts) {
    const ids = new Set();
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault(); el.setPointerCapture && el.setPointerCapture(e.pointerId);
      if (!ids.size) { el.classList.add("down"); buzz(opts && opts.strong); if (key) TB.press(key); if (opts && opts.tap) opts.tap(); }
      ids.add(e.pointerId);
    });
    const up = (e) => {
      if (!ids.delete(e.pointerId) || ids.size) return;
      el.classList.remove("down"); if (key) TB.release(key);
    };
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("lostpointercapture", up);
  }
  holdButton(root.querySelector("#hh-a"), "ok", { strong: true });
  holdButton(root.querySelector("#hh-b"), "back");
  holdButton(root.querySelector("#hh-start"), "menu");
  const selBtn = root.querySelector("#hh-select");
  holdButton(selBtn, null, { tap: () => { runOn = !runOn; selBtn.classList.toggle("lit", runOn); if (!runOn) TB.release("run"); } });

  const vib = root.querySelector("#hh-vib");
  const vibLabel = () => { vib.textContent = "VIBRATE " + (hapticsOn ? "ON" : "OFF"); };
  vibLabel();
  vib.addEventListener("click", () => {
    hapticsOn = !hapticsOn; vibLabel(); buzz(true);
    try { localStorage.setItem(HKEY, hapticsOn ? "1" : "0"); } catch (e) { /* no storage */ }
  });

  // d-pad: slide a finger around it to change direction
  const pad = root.querySelector("#hh-dpad");
  let padId = null, dir = null;
  function setDir(d) {
    if (d === dir) return;
    if (dir) TB.release(dir);
    dir = d;
    if (d) { TB.press(d); buzz(false); pad.dataset.dir = d; } else delete pad.dataset.dir;
  }
  function padMove(e) {
    const r = pad.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < r.width * 0.12) { setDir(null); return; }
    setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  }
  pad.addEventListener("pointerdown", (e) => {
    e.preventDefault(); if (padId !== null) return;
    padId = e.pointerId; pad.setPointerCapture && pad.setPointerCapture(e.pointerId); padMove(e);
  });
  pad.addEventListener("pointermove", (e) => { if (e.pointerId === padId) padMove(e); });
  const padUp = (e) => { if (e.pointerId !== padId) return; padId = null; setDir(null); };
  pad.addEventListener("pointerup", padUp); pad.addEventListener("pointercancel", padUp); pad.addEventListener("lostpointercapture", padUp);

  document.addEventListener("contextmenu", (e) => e.preventDefault());

  // Android back button acts like B
  const App = cap && cap.Plugins && cap.Plugins.App;
  if (native && App && App.addListener) {
    App.addListener("backButton", () => { TB.press("back"); setTimeout(() => TB.release("back"), 80); });
  }

  // ---------- name entry with the phone keyboard ----------
  const nameBox = root.querySelector("#hh-name"), nameIn = root.querySelector("#hh-name-in");
  let nameFor = null;
  function feedName() {
    if (!TB.textInput) return;
    for (let i = 0; i < 12; i++) TB.textInput({ key: "Backspace" });
    for (const ch of nameIn.value.slice(0, 10)) TB.textInput({ key: ch });
  }
  function doneName() {
    if (!TB.textInput) return;
    feedName(); nameIn.blur(); const fn = TB.textInput; fn({ key: "Enter" });
  }
  nameIn.addEventListener("input", feedName);
  nameIn.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); doneName(); } });
  nameIn.addEventListener("keyup", (e) => e.stopPropagation());
  root.querySelector("#hh-name-ok").addEventListener("click", doneName);

  // ---------- every frame: keep running held, show/hide the name box ----------
  (function tick() {
    if (runOn) TB.held.run = true;
    if (TB.textInput && nameFor !== TB.textInput) {
      nameFor = TB.textInput; nameIn.value = ""; nameBox.classList.add("show");
      setTimeout(() => nameIn.focus(), 50);
    } else if (!TB.textInput && nameFor) { nameFor = null; nameBox.classList.remove("show"); }
    requestAnimationFrame(tick);
  })();

  // keyboard hints in the story turn into button hints
  const say = TB.say;
  const swap = (m) => typeof m !== "string" ? m : m
    .replace("(Tip: walk with the arrow keys or WASD. Z, Space or Enter to talk. Esc opens the menu. Hold Shift to run.)",
      "(Tip: walk with the D-pad. Press A to talk and B to go back. Start opens the menu. Press Select to turn running on or off.)")
    .replace("press Z to", "press A to");
  TB.say = function (speaker, msg) { return msg === undefined ? say(swap(speaker)) : say(speaker, swap(msg)); };
})(window.TB);

// Laurel's Mack Attack Taxi: shared helpers (save, input, sound, pictures, the Blender kit loader)
window.LT = window.LT || {};
(function () {
  "use strict";
  var LT = window.LT;
  LT.HAVE = LT.HAVE || {};
  LT.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  LT.lerp = function (a, b, t) { return a + (b - a) * t; };
  LT.rng = function (seed) { var s = seed >>> 0 || 1; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  LT.pick = function (a) { return a[(Math.random() * a.length) | 0]; };
  LT.angDiff = function (a, b) { var d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  LT.$ = function (id) { return document.getElementById(id); };
  LT.reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  LT.isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
  LT.ARTV = 3;       // goes onto every picture's address: raise it when tools/cut_art.py has made new pictures
  LT.img = function (name) { return LT.HAVE["sprites/" + name] ? "sprites/" + name + ".webp?v=" + LT.ARTV : null; };
  // <img> tag for a picture, or a drawn stand-in (a coloured tile with a letter) when the picture is missing
  LT.pic = function (name, cls, alt) {
    var u = LT.img(name);
    if (u) return '<img class="' + (cls || "") + '" src="' + u + '" alt="' + (alt || "") + '" draggable="false">';
    return '<span class="' + (cls || "") + ' nopic">' + ((alt || name).charAt(0).toUpperCase()) + "</span>";
  };

  // ---------------------------------------------------------------- saved progress
  var KEY = "mfg-laurel-save";
  LT.fresh = function () {
    return { v: 1, coins: 0, stars: {}, best: {}, chal: {}, up: { engine: 0, tires: 0, brakes: 0, turbo: 0, tank: 0 }, own: { "paint-0": 1, "wheel-0": 1, "roof-box": 1, "horn-0": 1, "veh-van": 1, "sticker-0": 1 },
      paint: 0, wheel: 0, roof: "box", sticker: 0, horn: 0, veh: "van", found: {}, seen: {}, visits: 0, sound: 1, music: 1, endless: 0, endlessSpace: 0, space: 0, endlessSmash: 0, endlessSpaceSmash: 0 };
  };
  LT.save = LT.fresh();
  LT.loadSave = function () {
    try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1) { var f = LT.fresh(); for (var k in f) if (s[k] === undefined) s[k] = f[k]; LT.save = s; } } catch (e) { }
  };
  LT.store = function () { try { localStorage.setItem(KEY, JSON.stringify(LT.save)); } catch (e) { } };

  // ---------------------------------------------------------------- input: keyboard, game controllers, touch
  var keys = {}, pressedQ = [];
  var In = LT.In = { pads: [null, null], padSeen: false, touchSeen: false, t: {}, tpress: {}, last: "key" };
  var KEYMAP1 = { left: ["KeyA", "ArrowLeft"], right: ["KeyD", "ArrowRight"], gas: ["KeyW", "ArrowUp"], brake: ["KeyS", "ArrowDown"], drift: ["Space"], boost: ["ShiftLeft", "ShiftRight"], hop: ["KeyJ", "KeyZ"], honk: ["KeyH", "KeyX"], gadget: ["KeyG", "KeyC"] };
  var KEYMAP2 = [  // two players on one keyboard
    { left: ["KeyA"], right: ["KeyD"], gas: ["KeyW"], brake: ["KeyS"], drift: ["Space"], boost: ["ShiftLeft"], hop: ["KeyQ"], honk: ["KeyE"], gadget: ["KeyR"] },
    { left: ["ArrowLeft"], right: ["ArrowRight"], gas: ["ArrowUp"], brake: ["ArrowDown"], drift: ["Enter"], boost: ["ShiftRight"], hop: ["Slash"], honk: ["Period"], gadget: ["Comma"] }];
  function anyKey(list) { for (var i = 0; i < list.length; i++) if (keys[list[i]]) return true; return false; }
  addEventListener("keydown", function (e) {
    if (e.repeat) { if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); return; }
    keys[e.code] = true; pressedQ.push(e.code); In.last = "key"; document.documentElement.classList.remove("pad");
    if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault();
    LT.Sfx && LT.Sfx.unlock();
  });
  addEventListener("keyup", function (e) { keys[e.code] = false; });
  addEventListener("blur", function () { keys = {}; });
  var padPrev = [{}, {}], padEdge = [{}, {}];
  function readPads() {
    var gp = [];
    try { gp = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { gp = []; }
    var n = 0;
    for (var i = 0; i < gp.length && n < 2; i++) {
      var g = gp[i]; if (!g || !g.connected && g.connected !== undefined) continue;
      var b = function (k) { return !!(g.buttons[k] && (g.buttons[k].pressed || g.buttons[k].value > 0.4)); };
      var ax = g.axes || [];
      var st = { lx: Math.abs(ax[0] || 0) > 0.22 ? ax[0] : 0, ly: Math.abs(ax[1] || 0) > 0.35 ? ax[1] : 0,
        a: b(0), b: b(1), x: b(2), y: b(3), lb: b(4), rb: b(5), lt: g.buttons[6] ? g.buttons[6].value : 0, rt: g.buttons[7] ? g.buttons[7].value : 0,
        back: b(8), start: b(9), up: b(12) || (ax[1] || 0) < -0.6, down: b(13) || (ax[1] || 0) > 0.6, left: b(14) || (ax[0] || 0) < -0.6, right: b(15) || (ax[0] || 0) > 0.6 };
      var ed = {};
      for (var k in st) { if (typeof st[k] === "boolean") { ed[k] = st[k] && !padPrev[n][k]; if (ed[k]) { In.last = "pad"; In.padSeen = true; document.documentElement.classList.add("pad"); LT.Sfx && LT.Sfx.unlock(); } } }
      if (st.rt > 0.3 || st.lt > 0.3 || st.lx) { In.padSeen = true; }
      padPrev[n] = st; padEdge[n] = ed; In.pads[n] = st; n++;
    }
    for (; n < 2; n++) { In.pads[n] = null; padEdge[n] = {}; padPrev[n] = {}; }
  }
  In.frame = function () { readPads(); };
  In.endFrame = function () { pressedQ.length = 0; In.tpress = {}; };
  In.keyHit = function (code) { return pressedQ.indexOf(code) >= 0; };
  In.padHit = function (name, idx) { if (idx === undefined) return !!(padEdge[0][name] || padEdge[1][name]); return !!padEdge[idx][name]; };
  // menu actions this frame
  In.menu = function () {
    return { up: In.keyHit("ArrowUp") || In.keyHit("KeyW") || In.padHit("up"), down: In.keyHit("ArrowDown") || In.keyHit("KeyS") || In.padHit("down"),
      left: In.keyHit("ArrowLeft") || In.keyHit("KeyA") || In.padHit("left"), right: In.keyHit("ArrowRight") || In.keyHit("KeyD") || In.padHit("right"),
      ok: In.keyHit("Enter") || In.keyHit("Space") || In.padHit("a"), back: In.keyHit("Escape") || In.keyHit("Backspace") || In.padHit("b"),
      pause: In.keyHit("Escape") || In.keyHit("KeyP") || In.padHit("start"), tabL: In.keyHit("KeyQ") || In.padHit("lb"), tabR: In.keyHit("KeyE") || In.padHit("rb") };
  };
  // driving controls for player p (0 or 1); mode "solo" uses the whole keyboard, the first controller and touch
  var D = [{}, {}];
  In.drive = function (p, two) {
    var d = D[p], km = two ? KEYMAP2[p] : KEYMAP1, g = In.pads[two ? p : 0], t = (!two || p === 0) ? In.t : {};
    var steer = (anyKey(km.right) ? 1 : 0) - (anyKey(km.left) ? 1 : 0);
    if (g) { if (g.lx) steer = g.lx; else if (g.left) steer = -1; else if (g.right) steer = 1; }
    if (t.left) steer = -1; if (t.right) steer = 1;
    if (t.steer !== undefined && t.steer !== 0) steer = t.steer;
    d.steer = LT.clamp(steer, -1, 1);
    d.gas = anyKey(km.gas) ? 1 : 0; d.brake = anyKey(km.brake) ? 1 : 0;
    if (g) { d.gas = Math.max(d.gas, g.rt, g.a ? 1 : 0); d.brake = Math.max(d.brake, g.lt, g.b ? 1 : 0); }
    if (t.gas) d.gas = 1; if (t.brake) d.brake = 1;
    d.drift = anyKey(km.drift) || !!(g && g.x) || !!t.drift;
    d.boost = anyKey(km.boost) || !!(g && g.y) || !!t.boost;
    var hop = anyKey(km.hop) || !!(g && g.rb) || !!t.hop, honk = anyKey(km.honk) || !!(g && g.lb) || !!t.honk, gad = anyKey(km.gadget) || !!(g && g.up) || !!t.gadget;
    d.hopHit = hop && !d._hop; d._hop = hop; d.honkHit = honk && !d._honk; d._honk = honk; d.gadHit = gad && !d._gad; d._gad = gad;
    return d;
  };
  // the helper: a second controller can honk, launch snacks and boost for the driver
  In.helper = function () { var g = In.pads[1]; if (!g) return null; return { honk: In.padHit("a", 1) || In.padHit("lb", 1), gadget: In.padHit("x", 1) || In.padHit("up", 1), boost: g.y || g.rt > 0.4 }; };

  // touch buttons: any element with data-t="name" sets In.t[name] while held
  LT.bindTouch = function (root) {
    var held = {};
    function setFrom(e) {
      var now = {};
      for (var i = 0; i < e.touches.length; i++) {
        var el = document.elementFromPoint(e.touches[i].clientX, e.touches[i].clientY);
        while (el && el !== root && !(el.dataset && el.dataset.t)) el = el.parentNode;
        if (el && el.dataset && el.dataset.t) now[el.dataset.t] = el;
      }
      var k;
      for (k in held) if (!now[k]) { In.t[k] = false; held[k].classList.remove("act"); }
      for (k in now) { if (!In.t[k]) In.tpress[k] = true; In.t[k] = true; now[k].classList.add("act"); }
      held = now;
    }
    ["touchstart", "touchmove", "touchend", "touchcancel"].forEach(function (n) {
      root.addEventListener(n, function (e) { In.touchSeen = true; In.last = "touch"; document.documentElement.classList.remove("pad"); LT.Sfx && LT.Sfx.unlock(); setFrom(e); e.preventDefault(); }, { passive: false });
    });
  };

  // ---------------------------------------------------------------- sound (all made in code)
  var AC = null, master = null, musicGain = null, engine = null;
  var Sfx = LT.Sfx = {
    unlock: function () {
      if (AC) { if (AC.state === "suspended") AC.resume(); return; }
      try {
        var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        AC = new C(); master = AC.createGain(); master.gain.value = LT.save.sound ? 0.5 : 0; master.connect(AC.destination);
        musicGain = AC.createGain(); musicGain.gain.value = LT.save.music ? 0.22 : 0; musicGain.connect(master);
      } catch (e) { AC = null; }
    },
    setSound: function (on) { LT.save.sound = on ? 1 : 0; LT.store(); if (master) master.gain.value = on ? 0.5 : 0; },
    setMusic: function (on) { LT.save.music = on ? 1 : 0; LT.store(); if (musicGain) musicGain.gain.value = on ? 0.22 : 0; },
    tone: function (f, dur, type, vol, slide, when, dest) {
      if (!AC) return; var t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
      o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || 0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.02);
    },
    noise: function (dur, vol, freq, when) {
      if (!AC) return; var t = AC.currentTime + (when || 0), n = (AC.sampleRate * dur) | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var s = AC.createBufferSource(); s.buffer = b; var f = AC.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq || 900; var g = AC.createGain(); g.gain.value = vol || 0.2;
      s.connect(f); f.connect(g); g.connect(master); s.start(t);
    },
    play: function (name) {
      var S = Sfx;
      switch (name) {
        case "move": S.tone(520, 0.05, "square", 0.08); break;
        case "ok": S.tone(660, 0.07, "square", 0.12); S.tone(990, 0.1, "square", 0.12, 0, 0.06); break;
        case "back": S.tone(440, 0.08, "square", 0.1, 280); break;
        case "nope": S.tone(180, 0.15, "sawtooth", 0.12, 120); break;
        case "pickup": S.tone(523, 0.09, "triangle", 0.25); S.tone(659, 0.09, "triangle", 0.25, 0, 0.08); S.tone(784, 0.14, "triangle", 0.25, 0, 0.16); break;
        case "drop": [523, 659, 784, 1047].forEach(function (f, i) { S.tone(f, 0.12, "square", 0.14, 0, i * 0.07); }); break;
        case "late": S.tone(330, 0.2, "triangle", 0.2, 220); S.tone(247, 0.3, "triangle", 0.2, 180, 0.18); break;
        case "coin": S.tone(1319, 0.06, "square", 0.1); S.tone(1760, 0.12, "square", 0.1, 0, 0.05); break;
        case "note": S.tone(LT.pick([784, 880, 988, 1175]), 0.16, "triangle", 0.2); break;
        case "boing": S.tone(180, 0.25, "sine", 0.35, 520); S.noise(0.1, 0.15, 400); break;
        case "bump": S.noise(0.14, 0.3, 300); S.tone(110, 0.14, "sine", 0.3, 60); break;
        case "miss": S.noise(0.22, 0.14, 1800); S.tone(900, 0.12, "sine", 0.08, 1500); break;
        case "jump": S.tone(300, 0.3, "sine", 0.18, 900); break;
        case "land": S.noise(0.12, 0.25, 220); break;
        case "splash": S.noise(0.4, 0.3, 1400); break;
        case "corn": S.noise(0.06, 0.08, 2600); break;
        case "boost": S.noise(0.5, 0.25, 700); S.tone(200, 0.5, "sawtooth", 0.1, 700); break;
        case "tick": S.tone(1000, 0.03, "square", 0.08); break;
        case "star": S.tone(880, 0.1, "triangle", 0.2); S.tone(1320, 0.25, "triangle", 0.2, 0, 0.09); break;
        case "buy": S.tone(660, 0.06, "square", 0.12); S.tone(880, 0.06, "square", 0.12, 0, 0.06); S.tone(1320, 0.18, "square", 0.12, 0, 0.12); break;
        case "bell": S.tone(1568, 0.25, "sine", 0.2); S.tone(2093, 0.3, "sine", 0.14, 0, 0.1); break;
        case "moo": S.tone(160, 0.5, "sawtooth", 0.14, 110); break;
        case "snack": S.tone(700, 0.08, "square", 0.12, 1200); S.noise(0.1, 0.12, 2000, 0.05); break;
        case "go": S.tone(880, 0.3, "square", 0.16); break;
        case "ready": S.tone(440, 0.14, "square", 0.14); break;
        case "win": [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { S.tone(f, 0.16, "triangle", 0.2, 0, i * 0.11); }); break;
        case "lose": [392, 349, 311, 262].forEach(function (f, i) { S.tone(f, 0.22, "triangle", 0.18, 0, i * 0.18); }); break;
      }
    },
    honk: function (kind, big) {
      var v = big ? 0.3 : 0.2;
      switch (kind) {
        case 1: Sfx.tone(392, 0.12, "square", v); Sfx.tone(523, 0.12, "square", v, 0, 0.13); Sfx.tone(392, 0.2, "square", v, 0, 0.26); break;      // toot-toot
        case 2: Sfx.tone(180, 0.5, "sawtooth", v, 150); Sfx.tone(226, 0.5, "sawtooth", v, 190); break;                                    // big truck
        case 3: [659, 587, 523, 587, 659, 659, 659].forEach(function (f, i) { Sfx.tone(f, 0.1, "square", v * 0.8, 0, i * 0.1); }); break;  // little tune
        case 4: Sfx.tone(300, 0.35, "sine", v, 900); Sfx.tone(900, 0.3, "sine", v, 300, 0.3); break;                                       // slide whistle
        case 5: Sfx.tone(120, 0.08, "square", v, 300); Sfx.tone(140, 0.25, "sawtooth", v, 90, 0.1); break;                                 // duck quack
        default: Sfx.tone(420, 0.28, "square", v); Sfx.tone(530, 0.28, "square", v);
      }
    },
    engine: function (speed01, on) {
      if (!AC) return;
      if (!engine) { engine = { o: AC.createOscillator(), g: AC.createGain(), f: AC.createBiquadFilter() }; engine.o.type = "sawtooth"; engine.f.type = "lowpass"; engine.f.frequency.value = 500; engine.g.gain.value = 0; engine.o.connect(engine.f); engine.f.connect(engine.g); engine.g.connect(master); engine.o.start(); }
      engine.o.frequency.setTargetAtTime(48 + speed01 * 110, AC.currentTime, 0.08);
      engine.g.gain.setTargetAtTime(on ? 0.05 + speed01 * 0.05 : 0, AC.currentTime, 0.1);
    }
  };
  // a tiny tune player: each tune is a bass line and a melody on a loop
  var TUNES = {
    menu: { bpm: 112, bass: [0, 0, 5, 5, 7, 7, 5, 5], mel: [12, 16, 19, 16, 17, 21, 24, 21, 19, 23, 26, 23, 17, 21, 19, 16], root: 110 },
    drive: { bpm: 148, bass: [0, 0, 3, 3, 5, 5, 7, 7], mel: [12, 0, 15, 12, 17, 15, 12, 0, 19, 17, 15, 17, 12, 15, 10, 0], root: 98 },
    country: { bpm: 132, bass: [0, 7, 0, 7, 5, 12, 5, 12], mel: [12, 14, 16, 19, 16, 14, 12, 0, 17, 19, 21, 24, 21, 19, 17, 0], root: 110 },
    space: { bpm: 126, bass: [0, 0, 8, 8, 3, 3, 10, 10], mel: [24, 19, 15, 12, 20, 15, 12, 8, 22, 19, 15, 10, 22, 17, 14, 10], root: 87 }
  };
  var tune = null, tuneStep = 0, tuneNext = 0;
  Sfx.music = function (name) { if (tune === TUNES[name]) return; tune = TUNES[name] || null; tuneStep = 0; tuneNext = AC ? AC.currentTime + 0.1 : 0; };
  Sfx.tick = function () {
    if (!AC || !tune || AC.state !== "running") return;
    if (tuneNext < AC.currentTime - 0.5) tuneNext = AC.currentTime + 0.05;
    var beat = 60 / tune.bpm / 2;
    while (tuneNext < AC.currentTime + 0.2) {
      var w = tuneNext - AC.currentTime, m = tune.mel[tuneStep % tune.mel.length], b = tune.bass[((tuneStep / 2) | 0) % tune.bass.length];
      if (m) Sfx.tone(tune.root * Math.pow(2, m / 12), beat * 0.9, "square", 0.16, 0, w, musicGain);
      if (tuneStep % 2 === 0) Sfx.tone(tune.root / 2 * Math.pow(2, b / 12), beat * 1.8, "triangle", 0.4, 0, w, musicGain);
      if (tuneStep % 4 === 2) Sfx.tone(2400, 0.03, "square", 0.05, 0, w, musicGain);
      tuneStep++; tuneNext += beat;
    }
  };

  // ---------------------------------------------------------------- pictures for 3D
  var texCache = {};
  LT.tex = function (path, repeat) {       // path like "tex/road" or "sprites/pin-school"; null when the picture is missing
    if (texCache[path] !== undefined) return texCache[path];
    if (!LT.HAVE[path]) return (texCache[path] = null);
    var url = (LT.PACK && LT.PACK[path + ".webp"]) || (path + ".webp?v=" + LT.ARTV);
    var t = new THREE.TextureLoader().load(url);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = LT.isTouch ? 4 : 8;      // the renderer caps this at what the phone can do
    if (repeat !== false) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    return (texCache[path] = t);
  };
  LT.textTex = function (text, opts) {     // a sign made in code
    opts = opts || {}; var c = document.createElement("canvas"); c.width = opts.w || 256; c.height = opts.h || 64; var g = c.getContext("2d");
    g.fillStyle = opts.bg || "rgba(20,24,40,.85)"; var r = c.height * 0.3; g.beginPath(); g.moveTo(r, 0); g.arcTo(c.width, 0, c.width, c.height, r); g.arcTo(c.width, c.height, 0, c.height, r); g.arcTo(0, c.height, 0, 0, r); g.arcTo(0, 0, c.width, 0, r); g.fill();
    g.fillStyle = opts.fg || "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; var fs = c.height * 0.56; g.font = "bold " + fs + "px 'Trebuchet MS',sans-serif";
    while (g.measureText(text).width > c.width * 0.92 && fs > 8) { fs -= 2; g.font = "bold " + fs + "px 'Trebuchet MS',sans-serif"; }
    g.fillText(text, c.width / 2, c.height / 2 + 1);
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };

  // ---------------------------------------------------------------- the Blender kit (models/kit.glb): a tiny .glb reader
  // Each model in the kit is one mesh split by material; LT.KIT[name] = [{geo, mat}], ready for instancing.
  LT.KIT = {};
  function parseGLB(buf) {
    var dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546C67) throw new Error("not a glb");
    var jl = dv.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl)));
    var binStart = 20 + jl + 8;
    function acc(i) {
      var a = json.accessors[i], bv = json.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
      var off = binStart + (bv.byteOffset || 0) + (a.byteOffset || 0), T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array }[a.componentType];
      var arr = new T(buf.slice(off, off + a.count * n * T.BYTES_PER_ELEMENT));
      return { arr: arr, n: n, norm: !!a.normalized, type: a.componentType };
    }
    (json.nodes || []).forEach(function (node) {
      if (node.mesh === undefined) return;
      var parts = [];
      json.meshes[node.mesh].primitives.forEach(function (p) {
        var g = new THREE.BufferGeometry(), A = p.attributes, a;
        a = acc(A.POSITION); g.setAttribute("position", new THREE.BufferAttribute(a.arr, 3));
        if (A.NORMAL !== undefined) { a = acc(A.NORMAL); g.setAttribute("normal", new THREE.BufferAttribute(a.arr, 3)); }
        if (A.TEXCOORD_0 !== undefined) { a = acc(A.TEXCOORD_0); g.setAttribute("uv", new THREE.BufferAttribute(a.arr, 2)); }
        if (A.COLOR_0 !== undefined) {
          a = acc(A.COLOR_0); var cnt = a.arr.length / a.n, col = new Float32Array(cnt * 3), k = a.type === 5126 ? 1 : a.type === 5123 ? 1 / 65535 : 1 / 255;
          for (var i = 0; i < cnt; i++) { col[i * 3] = a.arr[i * a.n] * k; col[i * 3 + 1] = a.arr[i * a.n + 1] * k; col[i * 3 + 2] = a.arr[i * a.n + 2] * k; }
          g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        }
        if (p.indices !== undefined) { a = acc(p.indices); g.setIndex(new THREE.BufferAttribute(a.arr, 1)); }
        if (!g.attributes.normal) g.computeVertexNormals();
        parts.push({ geo: g, mat: (json.materials && p.material !== undefined ? json.materials[p.material].name : "flat") });
      });
      LT.KIT[node.name] = parts;
    });
  }
  // a .glb counts a picture's rows from the top and the game's pictures count from the bottom: turn every model's UVs over once
  function flipV() {
    for (var n in LT.KIT) LT.KIT[n].forEach(function (p) {
      var uv = p.geo.attributes.uv; if (!uv || p.geo.userData.flipped) return; p.geo.userData.flipped = true;
      for (var i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); uv.needsUpdate = true;
    });
  }
  function ownLoad() {
    if (LT.KITPACK) {
      try { var bin = atob(LT.KITPACK), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); parseGLB(u.buffer); } catch (e) { console.warn("kit", e); }
      return Promise.resolve();
    }
    return fetch("models/kit.glb?v=2").then(function (r) { if (!r.ok) throw new Error("kit " + r.status); return r.arrayBuffer(); }).then(parseGLB).catch(function (e) { console.warn("kit", e); });
  }
  // the shared loader reads the kit; the small reader above is only the spare
  LT.loadKit = function () { return loadKit().then(flipV); };
  function loadKit() {
    var M = window.MackModels;
    if (!(M && M.loadGLB)) return ownLoad();
    if (LT.KITPACK && M.registerPack) M.registerPack({ "kit.glb": LT.KITPACK });
    return M.loadGLB("models/kit.glb?v=2", { pack: "models/pack.js?v=2" }).then(function (g) {
      g.scene.children.forEach(function (node) {
        var parts = [];
        node.traverse(function (o) { if (o.isMesh) parts.push({ geo: o.geometry, mat: (o.material && o.material.name) || "flat" }); });
        if (parts.length) LT.KIT[node.name] = parts;
      });
      if (!LT.KIT.van) throw new Error("kit is empty");
    }).catch(function (e) { console.warn("kit (shared loader)", e && e.message); LT.KIT = {}; return ownLoad(); });
  }
  // materials the kit's material names turn into: "flat", "tint", "paint" and "glow" all share one sheet of small pictures
  // (tex/atlas.webp); every other name is a tiling texture tex/<name>.webp. All are multiplied by the model's own colours.
  var mats = {};
  LT.mat = function (name) {
    if (mats[name]) return mats[name];
    var m, T = THREE;
    switch (name) {
      case "flat": case "tint": case "paint": m = new T.MeshLambertMaterial({ vertexColors: true, map: LT.tex("tex/atlas", false) }); break;
      case "glow": m = new T.MeshBasicMaterial({ vertexColors: true, map: LT.tex("tex/atlas", false) }); break;
      case "glass": m = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.38, depthWrite: false }); break;
      case "dome": m = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide }); break;
      default:
        var t = LT.tex("tex/" + (name === "office" ? "glass" : name));
        m = new T.MeshLambertMaterial({ vertexColors: true, map: t || null, color: t ? 0xffffff : ({ brick: 0xa8523a, siding: 0xf2f2ee, roof: 0x5a606c, barn: 0xc23a2e, store: 0xe8cf9a, office: 0x58b8e8, grass: 0x5cb04a }[name] || 0xcccccc) });
    }
    m.name = name; return (mats[name] = m);
  };
  // one stand-alone copy of a kit model (for the van and other one-off things); colors: {paint:'#..', tint:'#..'}
  LT.kitObject = function (name, colors) {
    var grp = new THREE.Group(), parts = LT.KIT[name];
    if (!parts) { var bx = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), new THREE.MeshLambertMaterial({ color: 0xff8800 })); bx.position.y = 0.75; grp.add(bx); return grp; }
    parts.forEach(function (p) {
      var m = LT.mat(p.mat);
      if (colors && colors[p.mat]) { m = m.clone(); m.color.set(colors[p.mat]); }
      var mesh = new THREE.Mesh(p.geo, m); mesh.userData.part = p.mat; grp.add(mesh);
    });
    return grp;
  };
  LT.recolor = function (obj, part, color) { obj.traverse(function (o) { if (o.isMesh && o.userData.part === part) o.material.color.set(color); }); };
})();

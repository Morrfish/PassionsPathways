/* RICK AND COURTNEE: THE SKETCHBOOK AWAKENS - helpers: pictures, saving, sound, input (keys, pads, touch) */
(function () {
  "use strict";
  const R = window.R = { modes: {}, bosses: {} };
  R.$ = (s, p) => (p || document).querySelector(s);
  R.$$ = (s, p) => Array.from((p || document).querySelectorAll(s));
  R.el = function (tag, cls, html, parent) {
    const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e;
  };
  R.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  R.lerp = (a, b, t) => a + (b - a) * t;
  R.rand = (a, b) => a + Math.random() * (b - a);
  R.pick = a => a[Math.floor(Math.random() * a.length)];
  R.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  R.reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  R.isTouch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
  R.q = new URLSearchParams(location.search);

  /* ---------- pictures: only ever ask for pictures that exist ---------- */
  const HAVE = new Set(window.RICK_HAVE || []);
  R.have = n => HAVE.has("sprites/" + n);
  R.src = n => HAVE.has("sprites/" + n) ? "sprites/" + n + ".webp?v=3" : "";
  const imgs = {};
  R.img = function (n) {            // for canvas drawing; returns an Image (maybe not loaded yet) or null
    if (n in imgs) return imgs[n];
    if (n.startsWith("data:")) { const i = new Image(); i.src = n; return imgs[n] = i; }
    const key = HAVE.has("sprites/" + n) ? "sprites/" + n : HAVE.has("tex/" + n) ? "tex/" + n : null;
    if (!key) return imgs[n] = null;
    const i = new Image(); i.src = key + ".webp?v=3"; return imgs[n] = i;
  };
  R.ok = i => i && i.complete && i.naturalWidth > 0;
  R.pic = (n, cls) => R.src(n) ? '<img class="' + (cls || "") + '" src="' + R.src(n) + '" alt="" draggable="false">' : '<span class="nopic ' + (cls || "") + '"></span>';
  // draw picture n on a 2D canvas centred at x, bottom at y (or centred when mid), h tall; falls back to a blob
  R.draw = function (g, n, x, y, h, flip, mid, rot) {
    const i = R.img(n);
    if (!R.ok(i)) { g.fillStyle = "#3b4a9a"; g.beginPath(); g.arc(x, y - (mid ? 0 : h / 2), h * 0.35, 0, 7); g.fill(); return; }
    const w = h * i.naturalWidth / i.naturalHeight;
    if (flip || rot) { g.save(); g.translate(x, y - (mid ? 0 : h / 2)); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); }
    else g.drawImage(i, x - w / 2, mid ? y - h / 2 : y - h, w, h);
  };

  /* ---------- saving ---------- */
  const KEY = "mfg-rick-save";
  R.S = { done: {}, pages: {}, seen: {}, opts: { sound: 1, music: 1, screen: "auto" }, pencil: 0, crowns: [0, 0], players: 1, hero: 0, doodle: "", ending: "", arcade: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) Object.assign(R.S, s, { opts: Object.assign(R.S.opts, s.opts || {}) }); } catch (e) { }
  R.save = function () { try { localStorage.setItem(KEY, JSON.stringify(R.S)); } catch (e) { } };

  /* ---------- sound: everything is made in code ---------- */
  let ac = null, master = null, musicT = null, musicName = "";
  R.audioOn = function () {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    try { const C = window.AudioContext || window.webkitAudioContext; ac = new C(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination); } catch (e) { ac = null; }
    if (ac && musicName) { const n = musicName; musicName = ""; R.music(n); }
  };
  function tone(f, t, d, type, vol, f2) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(vol || 0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
  }
  function noise(t, d, vol, hp) {
    if (!ac) return;
    const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp || 800;
    s.buffer = b; g.gain.value = vol || 0.2; s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  const SFX = {
    move: t => tone(520, t, 0.05, "square", 0.06), ok: t => { tone(660, t, 0.08, "square", 0.1); tone(990, t + 0.07, 0.1, "square", 0.1); },
    back: t => tone(330, t, 0.1, "square", 0.08, 220), jump: t => tone(300, t, 0.16, "square", 0.09, 620),
    ink: t => { tone(880, t, 0.06, "triangle", 0.14); tone(1320, t + 0.05, 0.09, "triangle", 0.12); },
    gold: t => { [880, 1108, 1320, 1760].forEach((f, i) => tone(f, t + i * 0.06, 0.12, "triangle", 0.13)); },
    draw: t => { noise(t, 0.25, 0.12, 2500); tone(700, t, 0.25, "sawtooth", 0.05, 1400); },
    swap: t => { tone(440, t, 0.07, "sine", 0.14, 880); }, costume: t => { noise(t, 0.12, 0.1, 1200); tone(500, t + 0.05, 0.12, "square", 0.08, 1000); },
    hit: t => { noise(t, 0.12, 0.25, 500); tone(180, t, 0.12, "sawtooth", 0.12, 90); }, hurt: t => tone(300, t, 0.3, "sawtooth", 0.13, 80),
    slash: t => noise(t, 0.14, 0.2, 3000), shoot: t => tone(900, t, 0.12, "sawtooth", 0.07, 200), boom: t => { noise(t, 0.5, 0.35, 100); tone(90, t, 0.4, "sine", 0.3, 40); },
    five: t => { noise(t, 0.06, 0.3, 1500); [523, 659, 784, 1046].forEach((f, i) => tone(f, t + 0.05 + i * 0.07, 0.14, "triangle", 0.14)); },
    open: t => { tone(200, t, 0.3, "square", 0.08, 400); tone(600, t + 0.25, 0.2, "triangle", 0.12); }, fall: t => tone(700, t, 0.5, "sine", 0.14, 120),
    win: t => { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, t + i * 0.13, 0.22, "square", 0.11)); },
    bad: t => { tone(200, t, 0.2, "square", 0.1); tone(150, t + 0.18, 0.3, "square", 0.1); }, tick: t => tone(1000, t, 0.03, "square", 0.05),
    n0: t => tone(392, t, 0.25, "triangle", 0.2), n1: t => tone(494, t, 0.25, "triangle", 0.2), n2: t => tone(587, t, 0.25, "triangle", 0.2), n3: t => tone(784, t, 0.25, "triangle", 0.2),
    splat: t => { noise(t, 0.2, 0.25, 300); tone(240, t, 0.15, "sine", 0.15, 120); }, spring: t => tone(200, t, 0.3, "sine", 0.18, 900),
    grow: t => { tone(70, t, 0.55, "sawtooth", 0.2, 210); tone(140, t + 0.05, 0.5, "square", 0.08, 420); noise(t + 0.4, 0.35, 0.3, 120); }, shrink: t => tone(420, t, 0.35, "sine", 0.14, 110),
    stomp: t => { noise(t, 0.22, 0.3, 90); tone(70, t, 0.2, "sine", 0.28, 38); }, thud: t => tone(84, t, 0.09, "sine", 0.16, 50), key: t => { tone(1200, t, 0.08, "triangle", 0.12); tone(1600, t + 0.08, 0.15, "triangle", 0.12); }
  };
  R.sfx = function (n) { if (ac && R.S.opts.sound && SFX[n]) { try { SFX[n](ac.currentTime); } catch (e) { } } };
  const TUNES = {   // [tempo, scale root, pattern of scale steps (bass), lead pattern, wave]
    menu: [132, 262, [0, 4, 7, 4, 5, 9, 7, 4], [12, 16, 19, 16, 17, 21, 19, 14], "triangle"],
    desk: [150, 294, [0, 7, 4, 7, 5, 9, 7, 2], [12, 14, 16, 19, 17, 16, 14, 12], "square"],
    space: [160, 220, [0, 0, 7, 7, 3, 3, 10, 10], [12, 15, 19, 22, 24, 22, 19, 15], "sawtooth"],
    kingdom: [120, 247, [0, 7, 5, 7, 3, 7, 5, 2], [12, 19, 17, 15, 14, 15, 17, 12], "triangle"],
    stage: [176, 262, [0, 4, 7, 9, 10, 9, 7, 4], [12, 12, 16, 16, 19, 19, 21, 19], "square"],
    comic: [104, 220, [0, 3, 7, 3, 5, 8, 7, 0], [12, 15, 14, 12, 17, 15, 14, 10], "sine"],
    sparks: [144, 330, [0, 4, 7, 12, 5, 9, 12, 7], [16, 19, 24, 19, 21, 24, 28, 24], "triangle"],
    blank: [110, 196, [0, 6, 0, 6, 1, 7, 1, 7], [12, 13, 18, 13, 12, 18, 19, 13], "sine"],
    boss: [176, 196, [0, 0, 3, 0, 0, 5, 6, 5], [12, 15, 12, 18, 17, 15, 12, 10], "sawtooth"]
  };
  R.music = function (name) {
    if (name === musicName) return; musicName = name || "";
    if (musicT) { clearInterval(musicT); musicT = null; }
    if (!ac || !name || !TUNES[name]) return;
    const T = TUNES[name], beat = 60 / T[0] / 2; let step = 0, next = ac.currentTime + 0.1;
    musicT = setInterval(function () {
      if (!ac || !R.S.opts.music || R.paused) { next = ac ? ac.currentTime + 0.1 : 0; return; }
      while (next < ac.currentTime + 0.25) {
        const i = step % 16, bar = Math.floor(step / 16) % 4, tr = [0, 5, 3, 7][bar];
        if (i % 2 === 0) tone(T[1] / 2 * Math.pow(2, (T[2][(i / 2) % 8] + tr) / 12), next, beat * 1.6, "triangle", 0.09);
        if (i % 4 !== 3) tone(T[1] * Math.pow(2, (T[3][(i + bar) % 8] + tr - 12) / 12), next, beat * 0.9, T[4], 0.035);
        if (i % 4 === 2) noise(next, 0.04, 0.05, 4000);
        next += beat; step++;
      }
    }, 60);
  };

  /* ---------- input ---------- */
  // every source gives: x,y (-1..1), a,b,c,t (held), swap, start
  const keys = {};
  const K1 = { l: "KeyA", r: "KeyD", u: "KeyW", d: "KeyS", a: "KeyF", b: "KeyG", c: "KeyH", t: "KeyT" };
  const K2 = { l: "ArrowLeft", r: "ArrowRight", u: "ArrowUp", d: "ArrowDown", a: "KeyJ", b: "KeyK", c: "KeyL", t: "KeyI" };
  R.touch = { x: 0, y: 0, a: 0, b: 0, c: 0, t: 0, swap: 0 };
  function blank() { return { x: 0, y: 0, a: 0, b: 0, c: 0, t: 0, swap: 0, start: 0, pa: 0, pb: 0, pc: 0, pt: 0, pswap: 0, _a: 0, _b: 0, _c: 0, _t: 0, _s: 0 }; }
  R.blankInput = blank;
  R.slots = [blank(), blank()];
  R.nav = { up: 0, down: 0, left: 0, right: 0, ok: 0, back: 0, pause: 0 };
  R.padSeen = false;
  let navHeld = {}, navRep = 0;
  function fromKeys(m, o) { o.x += (keys[m.r] ? 1 : 0) - (keys[m.l] ? 1 : 0); o.y += (keys[m.d] ? 1 : 0) - (keys[m.u] ? 1 : 0); o.a |= !!keys[m.a]; o.b |= !!keys[m.b]; o.c |= !!keys[m.c]; o.t |= !!keys[m.t]; }
  function fromPad(p, o) {
    if (!p) return;
    const B = i => p.buttons[i] && p.buttons[i].pressed;
    let x = p.axes[0] || 0, y = p.axes[1] || 0; if (Math.hypot(x, y) < 0.25) x = y = 0;
    if (B(14)) x = -1; if (B(15)) x = 1; if (B(12)) y = -1; if (B(13)) y = 1;
    o.x += x; o.y += y; o.a |= !!B(0); o.b |= !!B(2); o.c |= !!B(3); o.t |= !!B(1); o.swap |= !!(B(4) || B(5)); o.start |= !!B(9);
  }
  function pads() { let l = []; try { l = Array.from(navigator.getGamepads ? navigator.getGamepads() : []).filter(p => p && p.connected !== false); } catch (e) { } return l; }
  R.pads = pads;
  const fresh = {}, late = {};
  R.pollEnd = function () { for (const k in late) { keys[k] = false; delete late[k]; } for (const k in fresh) delete fresh[k]; };
  R.poll = function () {
    const P = pads(), two = R.S.players === 2, raw = [blank(), blank()];
    if (!two) {
      fromKeys(K1, raw[0]); fromKeys(K2, raw[0]);
      raw[0].a |= !!(keys.Space || keys.KeyZ); raw[0].b |= !!(keys.KeyX || keys.KeyE); raw[0].c |= !!(keys.KeyC || keys.KeyR); raw[0].t |= !!keys.KeyV; raw[0].swap |= !!(keys.KeyQ || keys.Tab || keys.ShiftLeft || keys.ShiftRight);
      P.forEach(p => fromPad(p, raw[0]));
      const t = R.touch; raw[0].x += t.x; raw[0].y += t.y; raw[0].a |= t.a; raw[0].b |= t.b; raw[0].c |= t.c; raw[0].t |= t.t; raw[0].swap |= t.swap;
    } else {
      fromKeys(K1, raw[0]); fromKeys(K2, raw[1]);
      if (P.length >= 2) { fromPad(P[0], raw[0]); fromPad(P[1], raw[1]); } else if (P.length === 1) fromPad(P[0], R.padFor === 0 ? raw[0] : raw[1]);
    }
    for (let i = 0; i < 2; i++) {
      const o = R.slots[i], r = raw[i]; const m = Math.hypot(r.x, r.y);
      o.x = m > 1 ? r.x / m : r.x; o.y = m > 1 ? r.y / m : r.y;
      o.pa = r.a && !o._a; o.pb = r.b && !o._b; o.pc = r.c && !o._c; o.pt = r.t && !o._t; o.pswap = r.swap && !o._s;
      o.a = o._a = r.a ? 1 : 0; o.b = o._b = r.b ? 1 : 0; o.c = o._c = r.c ? 1 : 0; o.t = o._t = r.t ? 1 : 0; o.swap = o._s = r.swap ? 1 : 0;
    }
    // menu navigation from any source
    const n = { up: 0, down: 0, left: 0, right: 0, ok: 0, back: 0, pause: 0 };
    const ty = !!R.typing;      // a screen where the keyboard types letters (the secret code): only the arrow keys and Escape steer the menu there
    const h = { up: keys.ArrowUp || (!ty && keys.KeyW), down: keys.ArrowDown || (!ty && keys.KeyS), left: keys.ArrowLeft || (!ty && keys.KeyA), right: keys.ArrowRight || (!ty && keys.KeyD), ok: !ty && (keys.Enter || keys.Space) && !(document.activeElement && /^(BUTTON|A)$/.test(document.activeElement.tagName) && document.activeElement.offsetParent !== null), back: keys.Escape || (!ty && keys.Backspace), pause: keys.KeyP || keys.Escape };
    P.forEach(p => {
      const B = i => p.buttons[i] && p.buttons[i].pressed, ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      h.up = h.up || B(12) || ay < -0.6; h.down = h.down || B(13) || ay > 0.6; h.left = h.left || B(14) || ax < -0.6; h.right = h.right || B(15) || ax > 0.6;
      h.ok = h.ok || B(0); h.back = h.back || B(1); h.pause = h.pause || B(9);
      if (B(0) || B(1) || B(9) || Math.abs(ax) > 0.6 || Math.abs(ay) > 0.6 || B(12) || B(13) || B(14) || B(15)) { if (!R.padSeen) { R.padSeen = true; document.documentElement.classList.add("pad"); } }
    });
    const now = performance.now();
    for (const k in n) {
      if (h[k] && !navHeld[k]) { n[k] = 1; navRep = now + 380; }
      else if (h[k] && navHeld[k] && now > navRep && (k === "up" || k === "down" || k === "left" || k === "right")) { n[k] = 1; navRep = now + 140; }
      navHeld[k] = !!h[k];
    }
    R.nav = n;
  };
  addEventListener("keydown", e => {
    if (!keys[e.code]) fresh[e.code] = true; keys[e.code] = true; R.audioOn();
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab", "Backspace"].indexOf(e.code) >= 0 && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) e.preventDefault();
  });
  addEventListener("keyup", e => { if (fresh[e.code]) late[e.code] = true; else keys[e.code] = false; });      // a very quick tap still counts for one frame
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
  addEventListener("pointerdown", () => R.audioOn(), true);
  addEventListener("gamepadconnected", () => { });

  /* touch pad: a stick on the left, buttons on the right (built in index.html as #touch) */
  R.initTouch = function () {
    const root = R.$("#touch"); if (!root) return;
    const stick = R.$("#stick"), nub = R.$("#nub"); let sid = null;
    function turned() { return document.documentElement.classList.contains("turn"); }
    function mv(e) {
      const r = stick.getBoundingClientRect(); let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (turned()) { const t = dx; dx = dy; dy = -t; }
      const m = r.width / 2 * 0.8, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / m);
      R.touch.x = dx / d * k; R.touch.y = dy / d * k; if (k < 0.2) R.touch.x = R.touch.y = 0;
      nub.style.transform = "translate(" + (dx / d * k * 32) + "%," + (dy / d * k * 32) + "%)";
    }
    stick.addEventListener("pointerdown", e => { sid = e.pointerId; try { stick.setPointerCapture(sid); } catch (x) { } mv(e); e.preventDefault(); });
    stick.addEventListener("pointermove", e => { if (e.pointerId === sid) mv(e); });
    const end = e => { if (e.pointerId === sid) { sid = null; R.touch.x = R.touch.y = 0; nub.style.transform = ""; } };
    stick.addEventListener("pointerup", end); stick.addEventListener("pointercancel", end);
    R.$$("[data-tb]", root).forEach(b => {
      const k = b.dataset.tb;
      b.addEventListener("pointerdown", e => { R.touch[k] = 1; b.classList.add("on"); e.preventDefault(); });
      const up = () => { R.touch[k] = 0; b.classList.remove("on"); };
      b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("pointerleave", up);
    });
  };
  // button names for hints, by what the player is using
  R.btn = function (k) {
    if (R.padSeen) return { a: "A", b: "X", c: "Y", t: "B", swap: "LB" }[k];
    if (R.isTouch && R.S.players === 1) return { a: "A", b: "B", c: "C", t: "✋", swap: "⇄" }[k];
    if (R.S.players === 2) return { a: "F / J", b: "G / K", c: "H / L", t: "T / I", swap: "" }[k];
    return { a: "Space", b: "X", c: "C", t: "V", swap: "Q" }[k];
  };
})();

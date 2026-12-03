// Taleborn engine core: canvas, input, assets, text boxes, choices, scenes, save/load.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const W = 1920, H = 1080;
  TB.W = W; TB.H = H;
  TB.FONT = '"Nunito", "Trebuchet MS", "Segoe UI", sans-serif';

  // ---------- canvas ----------
  const canvas = document.getElementById("game");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  TB.ctx = ctx; TB.canvas = canvas;
  // TB.screenBox (set by handheld.js) can give a smaller box than the window
  function fit() {
    const box = TB.screenBox ? TB.screenBox() : { w: window.innerWidth, h: window.innerHeight };
    const s = Math.min(box.w / W, box.h / H);
    canvas.style.width = Math.floor(W * s) + "px";
    canvas.style.height = Math.floor(H * s) + "px";
  }
  window.addEventListener("resize", fit); fit();
  TB.fit = fit;

  // ---------- input ----------
  const KEYMAP = {
    ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left",
    ArrowRight: "right", KeyD: "right", KeyZ: "ok", Enter: "ok", Space: "ok", KeyX: "back",
    Escape: "menu", Backspace: "back", KeyM: "menu", ShiftLeft: "run", ShiftRight: "run",
  };
  TB.held = {};
  const queue = [];
  window.addEventListener("keydown", (e) => {
    const k = KEYMAP[e.code];
    if (TB.textInput) { TB.textInput(e); e.preventDefault(); return; }
    if (!k) return;
    e.preventDefault();
    if (!TB.held[k]) queue.push(k);
    TB.held[k] = true;
  });
  window.addEventListener("keyup", (e) => { const k = KEYMAP[e.code]; if (k) TB.held[k] = false; });
  window.addEventListener("blur", () => { TB.held = {}; });
  // mouse / touch: click = ok, or pick a hit box
  TB.hits = [];
  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width), y = (e.clientY - r.top) * (H / r.height);
    for (let i = TB.hits.length - 1; i >= 0; i--) {
      const h = TB.hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { h.fn(); return; }
    }
    queue.push("ok");
  });
  // on-screen buttons (handheld.js) press and release the same game keys
  TB.press = (k) => { if (!TB.held[k]) queue.push(k); TB.held[k] = true; };
  TB.release = (k) => { TB.held[k] = false; };
  TB.popKey = () => queue.shift();
  TB.clearKeys = () => { queue.length = 0; };

  // ---------- assets ----------
  // One Image per url, made once. (Preloading used to swap in a fresh Image for a url that was already
  // loading or loaded, so for a moment the art looked missing and the drawn circle stand-ins showed.)
  const imgCache = {};
  const getImg = (url) => {
    let im = imgCache[url];
    if (!im) { im = new Image(); im.onerror = () => { im.bad = true; }; im.src = url; imgCache[url] = im; }
    return im;
  };
  TB.img = function (url) {
    if (!url) return null;
    const im = getImg(url);
    return im.complete && im.naturalWidth ? im : null;
  };
  // still on its way (not loaded, not failed): draw nothing yet rather than a stand-in (owner 2026-12-03)
  TB.imgLoading = (url) => { if (!url) return false; const im = getImg(url); return !im.bad && !(im.complete && im.naturalWidth); };
  TB.preload = (urls, onProgress) => {
    const list = urls.filter(Boolean);
    let done = 0;
    return Promise.all(list.map((u) => new Promise((res) => {
      const im = getImg(u);
      const fin = () => { done++; if (onProgress) onProgress(done, list.length); res(); };
      if (im.complete || im.bad) fin();
      else { im.addEventListener("load", fin, { once: true }); im.addEventListener("error", fin, { once: true }); }
    })));
  };
  // load a big list quietly, a few at a time, so art the screen needs right now is never stuck behind it
  TB.backgroundLoad = function (urls, lanes) {
    const list = urls.filter((u) => u && !imgCache[u]);
    let i = 0;
    const next = () => { if (i < list.length) TB.preload([list[i++]]).then(next); };
    for (let k = 0; k < (lanes || 3); k++) next();
  };
  // wait for art, but never longer than ms (a slow phone still gets into the game)
  TB.waitArt = (urls, ms, onProgress) => Promise.race([TB.preload(urls, onProgress), new Promise((r) => setTimeout(r, ms || 8000))]);
  TB.artLoaded = (urls) => urls.filter(Boolean).every((u) => !TB.imgLoading(u));

  // ---------- drawing helpers ----------
  TB.rr = function (x, y, w, h, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw || 4; ctx.strokeStyle = stroke; ctx.stroke(); }
  };
  TB.text = function (s, x, y, size, color, align, weight) {
    ctx.font = (weight || 700) + " " + size + "px " + TB.FONT;
    ctx.fillStyle = color || "#2a2030"; ctx.textAlign = align || "left"; ctx.textBaseline = "top";
    ctx.fillText(s, x, y);
  };
  TB.wrap = function (s, maxW, size) {
    ctx.font = "700 " + size + "px " + TB.FONT;
    const words = s.split(" "), lines = []; let cur = "";
    for (const w of words) {
      const t = cur ? cur + " " + w : w;
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  };
  // fallback art for creatures without approved sprites: a soft blob in the type color
  TB.drawCreature = function (species, kind, x, y, size, flip, alpha) {
    const url = TB.spriteUrl(species, kind === "follow" ? "follow" : kind);
    const im = TB.img(url);
    if (!im && TB.imgLoading(url)) return; // art on its way: no circle stand-in
    ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    if (im) {
      if (flip) { ctx.translate(x + size, y); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, size, size); }
      else ctx.drawImage(im, x, y, size, size);
    } else {
      const c = TB.CREATURES[species];
      const col = TB.TYPE_COLORS[c.types[0]] || "#888";
      const r = size * (0.22 + 0.04 * Math.min(c.stage, 5));
      const cx = x + size / 2, cy = y + size - r - size * 0.04;
      ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(cx, y + size - size * 0.04, r, r * 0.25, 0, 0, 7); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.lineWidth = Math.max(3, size / 60); ctx.strokeStyle = "#2a2030"; ctx.stroke();
      if (kind !== "back") {
        ctx.fillStyle = "#fff"; const ex = r * 0.35;
        ctx.beginPath(); ctx.arc(cx - ex, cy - r * 0.15, r * 0.16, 0, 7); ctx.arc(cx + ex, cy - r * 0.15, r * 0.16, 0, 7); ctx.fill();
        ctx.fillStyle = "#2a2030";
        ctx.beginPath(); ctx.arc(cx - ex, cy - r * 0.12, r * 0.08, 0, 7); ctx.arc(cx + ex, cy - r * 0.12, r * 0.08, 0, 7); ctx.fill();
      }
      if (size >= 120) TB.text(c.name, cx, cy + r * 0.25, Math.max(16, size / 14), "rgba(255,255,255,0.9)", "center");
    }
    ctx.restore();
  };
  TB.drawIcon = function (species, x, y, size, frame) {
    const url = TB.spriteUrl(species, "icon"), im = TB.img(url);
    if (!im && TB.imgLoading(url)) return;
    if (im) { const fw = im.naturalWidth / 2; ctx.drawImage(im, (frame || 0) * fw, 0, fw, im.naturalHeight, x, y, size, size); }
    else TB.drawCreature(species, "front", x, y, size);
  };
  TB.typeBadge = function (t, x, y, w) {
    w = w || 120;
    TB.rr(x, y, w, 36, 18, TB.TYPE_COLORS[t] || "#999");
    TB.text(t.toUpperCase(), x + w / 2, y + 6, 20, "#fff", "center", 800);
  };

  // ---------- scenes ----------
  TB.scenes = [];
  TB.push = (s) => { TB.scenes.push(s); if (s.enter) s.enter(); return s; };
  TB.pop = (s) => { const i = TB.scenes.lastIndexOf(s); if (i >= 0) TB.scenes.splice(i, 1); };
  TB.top = () => TB.scenes[TB.scenes.length - 1];

  // ---------- text box (async) ----------
  // await TB.say("GRANDPA", "Rise and shine!")    (speaker optional)
  TB.say = function (speaker, msg) {
    if (msg === undefined) { msg = speaker; speaker = null; }
    msg = TB.fill(msg); if (speaker) speaker = TB.fill(speaker);
    return new Promise((resolve) => {
      const lines = TB.wrap(msg, W - 360, 44);
      const total = msg.length;
      const scene = {
        t: 0, done: false, modal: true,
        update(dt) { this.t += dt * 90; if (this.t >= total) this.done = true; },
        draw() { TB.hits = []; TB.drawTextBox(speaker, lines, this.done ? 1e9 : Math.floor(this.t)); },
        key(k) {
          if (k !== "ok" && k !== "back") return;
          if (!this.done) { this.done = true; return; }
          TB.pop(scene); resolve();
        },
      };
      TB.push(scene);
    });
  };
  TB.drawTextBox = function (speaker, lines, chars) {
    const x = 120, y = H - 300, w = W - 240, h = 260;
    TB.rr(x + 8, y + 10, w, h, 28, "rgba(30,20,40,0.35)");
    TB.rr(x, y, w, h, 28, "#fffaf2", "#3a2a48", 8);
    TB.rr(x + 14, y + 14, w - 28, h - 28, 20, null, "#f3c7d8", 3);
    let left = chars, strike = false;
    lines.forEach((ln, i) => {
      if (left <= 0) return;
      const vis = ln.slice(0, left), ty = y + 52 + i * 58;
      if (vis.indexOf("~~") < 0 && !strike) TB.text(vis, x + 60, ty, 44, "#2a2030", "left", 700);
      else { // ~~crossed-out words~~ (the Editor corrects himself)
        let tx = x + 60;
        vis.split("~~").forEach((seg, k) => {
          if (k > 0) strike = !strike;
          if (!seg) return;
          ctx.font = "700 44px " + TB.FONT; const sw = ctx.measureText(seg).width;
          TB.text(seg, tx, ty, 44, strike ? "#9a8a9a" : "#2a2030", "left", 700);
          if (strike) { ctx.strokeStyle = "#d8343a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx - 2, ty + 26); ctx.lineTo(tx + sw + 2, ty + 22); ctx.stroke(); }
          tx += sw;
        });
      }
      left -= ln.length + 1;
    });
    if (speaker && TB.drawPortrait) TB.drawPortrait(speaker, x + w - 300, y - 290, 260);
    if (speaker) {
      ctx.font = "800 34px " + TB.FONT;
      const tw = ctx.measureText(speaker).width + 60;
      TB.rr(x + 40, y - 34, tw, 60, 18, "#3a2a48");
      TB.text(speaker, x + 70, y - 22, 34, "#fff", "left", 800);
    }
    if (chars >= 1e8) {
      const b = (Math.sin(performance.now() / 180) + 1) * 5;
      ctx.fillStyle = "#e0507a"; ctx.beginPath();
      ctx.moveTo(x + w - 70, y + h - 60 + b); ctx.lineTo(x + w - 40, y + h - 60 + b); ctx.lineTo(x + w - 55, y + h - 40 + b); ctx.fill();
    }
  };

  // await TB.choose(["Yes", "No"], "optional prompt")  -> index
  TB.choose = function (options, prompt, opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      let sel = 0;
      const promptLines = prompt ? TB.wrap(TB.fill(prompt), W - 360, 44) : null;
      const scene = {
        modal: true,
        draw() {
          if (promptLines) TB.drawTextBox(null, promptLines, 1e7);
          ctx.font = "700 40px " + TB.FONT;
          const opts2 = options.map(TB.fill);
          const w = Math.max(...opts2.map((o) => ctx.measureText(o).width)) + 140;
          const h = opts2.length * 74 + 40;
          const x = W - 140 - w, y = (promptLines ? H - 330 : H - 120) - h;
          TB.rr(x, y, w, h, 24, "#fffaf2", "#3a2a48", 8);
          TB.hits = [];
          opts2.forEach((o, i) => {
            const oy = y + 24 + i * 74;
            if (i === sel) TB.rr(x + 16, oy - 4, w - 32, 66, 16, "#ffe0ec");
            TB.text((i === sel ? "▶ " : "   ") + o, x + 36, oy + 8, 40, "#2a2030");
            TB.hits.push({ x: x + 16, y: oy - 4, w: w - 32, h: 66, fn: () => { sel = i; scene.key("ok"); } });
          });
        },
        key(k) {
          if (k === "up") sel = (sel + options.length - 1) % options.length;
          if (k === "down") sel = (sel + 1) % options.length;
          if (k === "ok") { TB.hits = []; TB.pop(scene); resolve(sel); }
          if (k === "back" && opts.cancel !== undefined) { TB.hits = []; TB.pop(scene); resolve(opts.cancel); }
        },
      };
      TB.push(scene);
    });
  };

  // short notice ("Got 3 Honey Buns!")
  TB.notice = async function (msg) { await TB.say(null, "★ " + msg); };

  // text entry for the player's name
  TB.askName = function (prompt, def) {
    return new Promise((resolve) => {
      let name = "";
      const scene = {
        modal: true,
        draw() {
          ctx.fillStyle = "rgba(20,10,30,0.75)"; ctx.fillRect(0, 0, W, H);
          TB.rr(W / 2 - 520, H / 2 - 220, 1040, 440, 36, "#fffaf2", "#3a2a48", 8);
          TB.text(prompt, W / 2, H / 2 - 170, 48, "#3a2a48", "center", 800);
          TB.rr(W / 2 - 380, H / 2 - 50, 760, 110, 20, "#fff", "#e0507a", 6);
          const blink = Math.floor(performance.now() / 400) % 2 ? "|" : "";
          TB.text((name || "") + blink, W / 2, H / 2 - 22, 60, "#2a2030", "center", 800);
          TB.text("Type a name, then press Enter (max 10 letters)", W / 2, H / 2 + 100, 30, "#7a6a88", "center", 600);
        },
        key() {},
      };
      TB.textInput = (e) => {
        if (e.key === "Enter") { TB.textInput = null; TB.pop(scene); TB.clearKeys(); resolve(name.trim() || def); }
        else if (e.key === "Backspace") name = name.slice(0, -1);
        else if (e.key.length === 1 && /[A-Za-z0-9 '\-]/.test(e.key) && name.length < 10) name += e.key;
      };
      TB.push(scene);
    });
  };

  // fade
  TB.fade = function (ms, toBlack) {
    return new Promise((resolve) => {
      const start = performance.now();
      const scene = {
        modal: true, overlay: true,
        draw() {
          let p = Math.min(1, (performance.now() - start) / ms);
          ctx.fillStyle = "rgba(10,5,15," + (toBlack ? p : 1 - p) + ")"; ctx.fillRect(0, 0, W, H);
          if (p >= 1) { TB.pop(scene); resolve(); }
        },
        key() {},
      };
      TB.push(scene);
    });
  };
  TB.wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- game state ----------
  TB.newState = () => ({
    name: "Wren", party: [], box: [], bag: {}, coins: 0, flags: {}, seen: {}, caught: {},
    map: "bakery", x: 7, y: 6, dir: "down", starter: null, rivalStarter: null, rivalName: "Sage", seals: 0,
  });
  TB.S = TB.newState();
  TB.flag = (f) => !!TB.S.flags[f];
  TB.setFlag = (f, v) => { TB.S.flags[f] = v === undefined ? true : v; };
  TB.give = function (item, n) { TB.S.bag[item] = (TB.S.bag[item] || 0) + (n || 1); };
  TB.fill = function (s) {
    const S = TB.S;
    const st = S.party[0] ? TB.monName(S.party.find((m) => m.uid === S.starterUid) || S.party[0]) : "your Echo";
    return s.replace(/\{PLAYER\}/g, S.name).replace(/\{STARTER\}/g, st)
      .replace(/\{RIVAL_STARTER\}/g, S.rivalStarter ? TB.CREATURES[S.rivalStarter].name : "Sage's Echo")
      .replace(/\{LEAD\}/g, S.party[0] ? TB.monName(S.party[0]) : "your Echo")
      .replace(/\bSAGE\b/g, TB.rivalName().toUpperCase()).replace(/\bSage\b/g, TB.rivalName());
  };
  // the rival is "Sage" in every script line; the player can rename them at the start (owner 2026-11-29)
  TB.rivalName = () => (TB.S && TB.S.rivalName) || "Sage";
  TB.save = function () {
    try { localStorage.setItem("taleborn_save_v1", JSON.stringify(TB.S)); return true; } catch (e) { return false; }
  };
  TB.load = function () {
    try { const s = localStorage.getItem("taleborn_save_v1"); if (s) { TB.S = JSON.parse(s); if (TB.ensureStyle) TB.ensureStyle(); return true; } } catch (e) { /* none */ }
    return false;
  };
  // Save backup (owner 2026-11-30: progress was lost when the phone made her reinstall). The code is the
  // whole save as text; it is copied to the clipboard and can be pasted back on the title screen.
  TB.exportSave = async function () {
    TB.save();
    const code = "TALEBORN1:" + btoa(unescape(encodeURIComponent(JSON.stringify(TB.S))));
    try { await navigator.clipboard.writeText(code); return true; } catch (e) { /* try the old way */ }
    try {
      const ta = document.createElement("textarea"); ta.value = code; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove(); return ok;
    } catch (e) { return false; }
  };
  TB.importSave = async function () {
    let code = null;
    try { code = await navigator.clipboard.readText(); } catch (e) { /* ask instead */ }
    if (!code || code.indexOf("TALEBORN1:") < 0) code = window.prompt("Paste your Taleborn save code here:", "");
    if (!code) return false;
    try {
      const S = JSON.parse(decodeURIComponent(escape(atob(code.trim().replace(/^.*TALEBORN1:/, "")))));
      if (!S || !Array.isArray(S.party)) return false;
      localStorage.setItem("taleborn_save_v1", JSON.stringify(S));
      return true;
    } catch (e) { return false; }
  };
  TB.hasSave = () => { try { return !!localStorage.getItem("taleborn_save_v1"); } catch (e) { return false; } };
  TB.healParty = () => TB.S.party.forEach((m) => { m.hp = m.maxhp; m.moves.forEach((mv) => { mv.pp = TB.MOVES[mv.id].pp; }); m.status = null; });

  // ---------- main loop ----------
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    try { step(now); } catch (e) { console.error(e); }
  }
  function step(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const k = TB.popKey();
    const top = TB.top();
    if (k && top && top.key) top.key(k);
    for (const s of TB.scenes) if (s.update) s.update(dt);
    ctx.clearRect(0, 0, W, H);
    // draw from the deepest full-screen scene upward
    let start = 0;
    for (let i = TB.scenes.length - 1; i >= 0; i--) if (TB.scenes[i].full) { start = i; break; }
    for (let i = start; i < TB.scenes.length; i++) TB.scenes[i].draw();
  }
  TB.startLoop = () => requestAnimationFrame(frame);
  // a calm loading screen (used while art loads, instead of showing drawn stand-ins); p = 0..1 or null
  TB.drawLoading = function (t, p) {
    const g = ctx.createLinearGradient(0, 0, 0, TB.H); g.addColorStop(0, "#ffd6e6"); g.addColorStop(1, "#d6ecff");
    ctx.fillStyle = g; ctx.fillRect(0, 0, TB.W, TB.H);
    const dots = ".".repeat(1 + Math.floor((t || 0) * 2.5) % 3);
    TB.text("Loading" + dots, TB.W / 2 - 110, TB.H / 2 - 60, 56, "#3a2a48", "left", 900);
    if (p !== undefined && p !== null) {
      TB.rr(TB.W / 2 - 320, TB.H / 2 + 30, 640, 36, 18, "#fffaf2", "#3a2a48", 5);
      if (p > 0) TB.rr(TB.W / 2 - 314, TB.H / 2 + 36, Math.max(24, 628 * Math.min(1, p)), 24, 12, "#e0507a");
    }
  };
})(window.TB);

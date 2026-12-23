// Claire's World: shared helpers (art loading, saving, sound, screens, little drawing tools).
(function () {
  "use strict";
  var CW = window.CW = {};
  CW.debug = /[?&]debug/.test(location.search);
  CW.reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = CW.$ = function (id) { return document.getElementById(id); };

  // ---------- art ----------
  var have = {}, imgs = {};
  (window.CLAIRE_ART || []).forEach(function (n) { have[n] = true; });
  CW.has = function (n) { return !!have[n]; };
  CW.img = function (n) { var i = imgs[n]; return i && i.complete && i.naturalWidth ? i : null; };
  CW.loadArt = function (names, done) {
    var left = 1;
    function one() { if (--left === 0 && done) done(); }
    names.forEach(function (n) {
      if (!have[n] || imgs[n]) return;
      left++; var i = new Image(); imgs[n] = i; i.onload = one; i.onerror = one; i.src = "sprites/" + n + ".webp";
    });
    one();
  };
  CW.url = function (n) { return "sprites/" + n + ".webp"; };

  // ---------- save ----------
  var KEY = "ffgn-claire-save", GKEY = "ffgn-claire-gallery";
  var def = { stars: { softball: [0, 0, 0, 0, 0], art: [0, 0, 0, 0, 0], salon: [0, 0, 0, 0, 0] },
    custom: { uni: 0, trim: 0, number: 7, room: 0, salon: 1, salon2: 0, bat: 0, glove: 0, bow: 0, outfit: 0 }, mute: false, trophy: false,
    uncle: { sb: 0, salon: 0 } };   // uncle: best stars against / for Uncle Courtnee (extras, outside the 15 per game)
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  for (var k in def) if (S[k] == null) S[k] = JSON.parse(JSON.stringify(def[k]));
  for (k in def.custom) if (S.custom[k] == null) S.custom[k] = def.custom[k];
  for (k in def.uncle) if (S.uncle[k] == null) S.uncle[k] = def.uncle[k];
  CW.S = S;
  CW.save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  CW.setStars = function (game, lv, n) { if (n > (S.stars[game][lv] || 0)) { S.stars[game][lv] = n; CW.save(); } };
  CW.unlocked = function (game, lv) { return CW.debug || lv === 0 || S.stars[game][lv - 1] > 0; };

  // gallery: [{id, img, title, by, frame, slot, kind, ribbon, votes}]
  var G;
  try { G = JSON.parse(localStorage.getItem(GKEY)) || []; } catch (e) { G = []; }
  CW.gallery = G;
  CW.saveGallery = function () {
    try { localStorage.setItem(GKEY, JSON.stringify(G)); return true; }
    catch (e) { return false; }
  };

  // ---------- colors ----------
  CW.UNI = [["Teal", null], ["Scarlet", 348], ["Royal blue", 222], ["Purple", 275], ["Green", 130], ["Orange", 24], ["Gold", 46]];
  CW.TRIM = [["Pink", null], ["Gray", -1], ["Yellow", 50], ["Sky", 200], ["Lime", 95], ["Purple", 280], ["Red", 2]];
  CW.ROOM = [["Teal", null], ["Lavender", 265], ["Sky", 210], ["Mint", 140], ["Peach", 18], ["Rose", 335]];
  CW.SALONC = [["Pink", "#ffd3e4", "#ff5fa2"], ["Teal", "#c8f1ee", "#12a5a5"], ["Lilac", "#e4d7ff", "#8a5cf0"], ["Sunny", "#fff0b8", "#f0a800"], ["Mint", "#d6f7dc", "#2fae62"], ["Sky", "#d3ecff", "#2f8fe0"]];
  function hsl2rgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360; var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    function f(t) { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
  }
  function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    return [h, s, l];
  }
  CW.hsl2rgb = hsl2rgb; CW.rgb2hsl = rgb2hsl;
  // Repaint the pixels of a picture whose hue sits in a band (the teal uniform, the pink trim, the teal walls).
  // bands: [{from,to,minS,hue}]  hue -1 = gray, null = leave alone.
  CW.recolor = function (img, bands) {
    var c = document.createElement("canvas"); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
    var x = c.getContext("2d"); x.drawImage(img, 0, 0);
    bands = bands.filter(function (b) { return b.hue != null; });
    if (!bands.length) return c;
    var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (var i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      var h = rgb2hsl(p[i], p[i + 1], p[i + 2]);
      for (var j = 0; j < bands.length; j++) {
        var b = bands[j];
        if (h[0] >= b.from && h[0] <= b.to && h[1] >= b.minS && h[2] > .08 && h[2] < .95) {
          var rgb = b.hue < 0 ? hsl2rgb(0, 0, h[2] * .9 + .12) : hsl2rgb(b.hue, Math.min(1, h[1] * (b.sat || 1)), h[2]);
          p[i] = rgb[0]; p[i + 1] = rgb[1]; p[i + 2] = rgb[2]; break;
        }
      }
    }
    x.putImageData(d, 0, 0); return c;
  };
  var uniCache = {}, uniKey = "";
  // Claire's softball pictures in the uniform colors she picked
  CW.uni = function (name) {
    var key = S.custom.uni + "/" + S.custom.trim;
    if (key !== uniKey) { uniCache = {}; uniKey = key; }
    if (uniCache[name]) return uniCache[name];
    var im = CW.img(name); if (!im) return null;
    if (!S.custom.uni && !S.custom.trim) return im;
    return uniCache[name] = CW.recolor(im, [
      { from: 160, to: 200, minS: .3, hue: CW.UNI[S.custom.uni][1] },
      { from: 310, to: 352, minS: .45, hue: CW.TRIM[S.custom.trim][1] }]);
  };

  // ---------- My Style: gear and outfits ----------
  // need: null = free, {g:"softball", n:4} = stars in one game, {n:15} = stars in all three together
  CW.BATS = [["Classic stripes", null, null], ["Snow white", "snow", null], ["Flame", "flame", { n: 5 }], ["Rainbow", "rainbow", { n: 12 }], ["Pink glitter", "glitter", { n: 20 }]];
  CW.GLOVES = [["Brown", "#b9783f", null], ["Pink", "#ff6fae", null], ["Teal", "#2fc4bd", null], ["Purple", "#a878f0", { g: "softball", n: 3 }], ["Scarlet", "#e0304f", { g: "softball", n: 6 }], ["Gold", "#f5c531", { g: "softball", n: 10 }]];
  CW.BOWS = [["Pink", "#ff6fae", null], ["Teal", "#2fc4bd", null], ["White", "#ffffff", null], ["Yellow", "#ffd84a", { n: 4 }], ["Purple", "#a878f0", { n: 8 }], ["Scarlet", "#e0304f", { n: 16 }], ["No bow", null, null]];
  CW.OUTFITS = [["Everyday", "claire-everyday", null], ["Teal hoodie", "outfit-hoodie", null], ["Softball uniform", "outfit-uniform", null], ["Summer uniform", "outfit-shorts", { g: "softball", n: 4 }],
    ["Painter overalls", "outfit-painter", { g: "art", n: 4 }], ["Party dress", "outfit-party", { g: "salon", n: 4 }], ["Game day", "outfit-gameday", { n: 15 }]];
  CW.totalStars = function (g) {
    function sum(a) { return (a || []).reduce(function (p, q) { return p + (q || 0); }, 0); }
    return g ? sum(S.stars[g]) : sum(S.stars.softball) + sum(S.stars.art) + sum(S.stars.salon);
  };
  CW.locked = function (need) { return !!need && !CW.debug && CW.totalStars(need.g) < need.n; };
  CW.needText = function (need) { return need.n + (need.g ? " " + { softball: "softball", art: "art studio", salon: "salon" }[need.g] : "") + " stars" + (need.g ? "" : " in all"); };
  // a choice that is missing, out of range or still locked falls back to the first one
  function choice(list, key) { var i = S.custom[key]; return list[i] && !CW.locked(list[i][2]) ? i : 0; }
  CW.batId = function () { var b = CW.BATS[choice(CW.BATS, "bat")][1]; return b && CW.has("batov-" + b + "-0") && CW.has("claire-nobat-0") ? b : null; };
  CW.outfitArt = function () { var o = CW.OUTFITS[choice(CW.OUTFITS, "outfit")][1]; return CW.has(o) ? o : "claire-everyday"; };
  CW.gloveCol = function () { return CW.GLOVES[choice(CW.GLOVES, "glove")][1]; };
  CW.bowCol = function () { return CW.BOWS[choice(CW.BOWS, "bow")][1]; };
  CW.trimCol = function () { var t = CW.TRIM[S.custom.trim][1]; return t == null ? "#ff4f96" : t < 0 ? "#a7b1b7" : "hsl(" + t + ",85%,58%)"; };
  // the white gear pictures (glove, visor, bow, cleats) in a color
  var tintCache = {};
  CW.tint = function (name, col) {
    var k = name + col, im = CW.img(name); if (tintCache[k]) return tintCache[k]; if (!im || !col) return null;
    var c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; var q = c.getContext("2d");
    q.drawImage(im, 0, 0); q.globalCompositeOperation = "multiply"; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height);
    q.globalCompositeOperation = "destination-in"; q.drawImage(im, 0, 0);
    return tintCache[k] = c;
  };
  // Claire's softball kit in a row: bat, glove, visor, bow, cleats. Used on the My Style card and the softball win screen.
  CW.KITART = ["gear-bat-snow", "gear-bat-flame", "gear-bat-rainbow", "gear-bat-glitter", "bat", "gear-glove", "gear-visor", "gear-bow", "gear-cleats"];
  CW.kit = function (q, x0, y0, w, h) {
    var b = CW.BATS[choice(CW.BATS, "bat")][1], items = [CW.img(b ? "gear-bat-" + b : "bat"), CW.tint("gear-glove", CW.gloveCol()), CW.tint("gear-visor", CW.trimCol()), CW.tint("gear-bow", CW.bowCol()), CW.tint("gear-cleats", CW.trimCol())];
    var cw = w / items.length;
    items.forEach(function (im, i) {
      if (!im) return; var k = Math.min(cw * .9 / im.width, h / im.height), dw = im.width * k, dh = im.height * k;
      q.drawImage(im, x0 + cw * i + (cw - dw) / 2, y0 + (h - dh) / 2, dw, dh);
    });
  };
  // the picture of an outfit, with the softball ones in her uniform colors
  CW.outfitPic = function (name) { return /^outfit-(uniform|shorts)$/.test(name) ? CW.uni(name) : CW.img(name); };
  // Where the hair bow sits on each picture of Claire: [x, y, width, turn in degrees] in the picture's own pixels.
  var BOWPOS = { "claire-everyday": [40, 20, 34, 25], "outfit-hoodie": [40, 20, 34, 25], "claire-uniform": [28, 50, 30, 60], "outfit-uniform": [28, 50, 30, 60], "outfit-shorts": [28, 50, 30, 60],
    "outfit-painter": [62, 20, 34, 25], "outfit-party": [42, 20, 34, 25], "outfit-gameday": [28, 58, 28, 60],
    "claire-bat-0": [137, 62, 44, -60], "claire-bat-1": [100, 95, 44, -60], "claire-bat-2": [98, 105, 44, -60], "claire-bat-3": [105, 60, 44, -60],
    "claire-pitch-0": [165, 45, 40, -60], "claire-pitch-1": [148, 45, 40, -60], "claire-pitch-2": [160, 62, 40, -60], "claire-pitch-3": [150, 82, 40, -60] };
  CW.DRESSART = ["gear-bow", "glv-claire-pitch-0", "glv-claire-pitch-1", "glv-claire-pitch-2", "glv-claire-pitch-3", "glv-claire-uniform", "glv-outfit-uniform", "glv-outfit-shorts"];
  // A picture of Claire as she is dressed in My Style: uniform colors, the glove in its color (a grey layer over the glove, tinted), the bow on her hair.
  var dressCache = {}, dressKey = "";
  CW.claire = function (name) {
    var key = [S.custom.uni, S.custom.trim, CW.gloveCol(), CW.bowCol()].join("/");
    if (key !== dressKey) { dressCache = {}; dressKey = key; }
    if (dressCache[name]) return dressCache[name];
    var soft = /^claire-(bat|nobat|pitch|uniform)|^outfit-(uniform|shorts)$/.test(name), base = soft ? CW.uni(name) : CW.img(name); if (!base) return null;
    var gname = "glv-" + name, glove = CW.has(gname) && CW.gloveCol() !== CW.GLOVES[0][1], bp = BOWPOS[name.replace("nobat", "bat")], bow = bp && CW.bowCol() && CW.has("gear-bow");
    if (!glove && !bow) return base;
    if ((glove && !CW.img(gname)) || (bow && !CW.img("gear-bow"))) return base;      // still loading: plain for now, not remembered
    var c = document.createElement("canvas"), q; c.width = base.naturalWidth || base.width; c.height = base.naturalHeight || base.height; q = c.getContext("2d");
    q.drawImage(base, 0, 0);
    if (glove) q.drawImage(CW.tint(gname, CW.gloveCol()), 0, 0);
    if (bow) { var b = CW.tint("gear-bow", CW.bowCol()), h = bp[2] * b.height / b.width; q.save(); q.translate(bp[0], bp[1]); q.rotate(-bp[3] * Math.PI / 180); q.drawImage(b, -bp[2] / 2, -h / 2, bp[2], h); q.restore(); }
    return dressCache[name] = c;
  };
  // her chosen outfit as a picture for the pop-ups (intro and win screens), next to whatever pose they already show
  CW.outfitHTML = function (opt) {
    var p = CW.claire(CW.outfitArt()); if (!p) return "";
    return '<img class="pose' + (opt ? " opt" : "") + '" src="' + (p.toDataURL ? p.toDataURL() : p.src) + '" alt="Claire in her outfit">';
  };
  CW.poses = function (html, opt) { var o = CW.outfitHTML(opt); /* opt: leave her out on a short screen, where the box is already full */ return o ? '<div class="row poses">' + o + (html || "") + "</div>" : html || ""; };

  // ---------- sound (all made in code) ----------
  var AC = null, master = null;
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .5; master.connect(AC.destination); } catch (e) { AC = null; } }
    if (AC && AC.state === "suspended") AC.resume();
    return AC;
  }
  function tone(f, t, d, type, vol, slide) {
    var a = ac(); if (!a || S.mute) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (t || 0);
    o.type = type || "sine"; o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + d);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol || .2, t0 + .01); g.gain.exponentialRampToValueAtTime(.001, t0 + d);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + .02);
  }
  function noise(t, d, vol, freq, q) {
    var a = ac(); if (!a || S.mute) return;
    var n = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
    for (var i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.value = vol || .2;
    s.buffer = buf; s.connect(f); f.connect(g); g.connect(master); s.start(a.currentTime + (t || 0));
  }
  var SFX = {
    tap: function () { tone(660, 0, .06, "triangle", .12); },
    pick: function () { tone(520, 0, .07, "triangle", .14); tone(780, .06, .09, "triangle", .12); },
    back: function () { tone(420, 0, .08, "triangle", .12, 300); },
    crack: function () { noise(0, .09, .5, 2400, .8); tone(220, 0, .12, "square", .14, 90); },
    tip: function () { noise(0, .05, .25, 3200, 2); },
    whiff: function () { noise(0, .22, .18, 700, .6); },
    throw_: function () { noise(0, .18, .14, 1100, .7); },
    mitt: function () { noise(0, .07, .35, 500, 1); },
    homer: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * .09, .22, "triangle", .2); }); },
    cheer: function () { noise(0, .9, .16, 1800, .3); noise(.1, .8, .12, 2600, .3); },
    aww: function () { tone(330, 0, .25, "sine", .16, 250); tone(250, .22, .35, "sine", .16, 190); },
    splash: function () { noise(0, .5, .35, 900, .4); tone(300, 0, .3, "sine", .1, 90); },
    boing: function () { tone(180, 0, .3, "sine", .25, 520); },
    win: function () { [523, 659, 784, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .12, .25, "triangle", .2); }); },
    star: function () { tone(880, 0, .1, "triangle", .18); tone(1320, .08, .18, "triangle", .16); },
    snip: function () { noise(0, .04, .3, 4200, 3); noise(.07, .04, .25, 3600, 3); },
    spray: function () { noise(0, .12, .08, 5000, .5); },
    sparkle: function () { [1568, 2093, 2637].forEach(function (f, i) { tone(f, i * .05, .12, "sine", .1); }); },
    pop: function () { tone(500, 0, .08, "sine", .2, 900); },
    stamp: function () { tone(200, 0, .07, "square", .12, 120); },
    fill: function () { tone(300, 0, .2, "sine", .14, 700); },
    camera: function () { noise(0, .03, .4, 3000, 2); noise(.09, .06, .3, 1500, 1); },
    tick: function () { tone(1000, 0, .03, "square", .06); },
    check: function () { tone(784, 0, .08, "triangle", .16); tone(1047, .07, .14, "triangle", .16); }
  };
  CW.sfx = function (n) { try { if (SFX[n]) SFX[n](); } catch (e) {} };
  CW.setMute = function (m) {
    S.mute = m; CW.save();
    ["btnTitleSound", "btnRoomSound", "pzSound"].forEach(function (id) { var b = $(id); if (b) b.textContent = "Sound: " + (m ? "off" : "on"); });
  };

  // ---------- screens ----------
  var cur = "title", hooks = {};
  CW.onShow = function (id, fn) { hooks[id] = fn; };
  CW.show = function (id) {
    var all = document.querySelectorAll(".scr");
    for (var i = 0; i < all.length; i++) all[i].classList.toggle("on", all[i].id === "scr-" + id);
    cur = id; if (hooks[id]) hooks[id]();
    window.dispatchEvent(new Event("cw-screen"));
  };
  CW.screen = function () { return cur; };
  var toastT = 0;
  CW.toast = function (msg, ms) {
    var t = $("toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, ms || 1900);
  };
  // message box: CW.msg("<html>", [["Label", fn, "pink"], ...])
  CW.msg = function (html, btns) {
    var b = $("msgBox"); b.innerHTML = html;
    var row = document.createElement("div"); row.className = "row wrap";
    (btns || [["OK"]]).forEach(function (d) {
      var x = document.createElement("button"); x.className = d[2] ? "big " + d[2] : "pill"; x.textContent = d[0];
      if (/^(Back|OK|Never mind|Keep working|Cancel|Close|Not now|Done|No)\b/i.test(d[0])) x.setAttribute("data-padback", "1");   // the controller's B button presses this one
      x.onclick = function () { $("ovMsg").classList.remove("on"); CW.sfx("tap"); if (d[1]) d[1](); };
      row.appendChild(x);
    });
    b.appendChild(row); $("ovMsg").classList.add("on");
  };
  CW.closeMsg = function () { $("ovMsg").classList.remove("on"); };
  // Choose or spell a short text with buttons only (so a controller, or a finger with no keyboard, can do it).
  // o: {title, value, ideas:[...], max}; cb(text) when Done is pressed.
  CW.pickText = function (o, cb) {
    var b = $("msgBox"), val = (o.value || "").slice(0, o.max || 24), max = o.max || 24;
    b.innerHTML = '<div class="tp"><div class="tphead"><h2>' + o.title + '</h2><div class="tpval" id="tpVal" aria-live="polite"></div></div><div class="ideas" id="tpIdeas"></div><div class="tpkeys" id="tpKeys"></div><div class="row wrap" id="tpRow"></div></div>';
    function show() { $("tpVal").textContent = val || "\u00a0"; }
    function btn(el, label, fn, cls, aria) { var x = document.createElement("button"); x.textContent = label; if (cls) x.className = cls; if (aria) x.setAttribute("aria-label", aria); x.onclick = function () { CW.sfx("tap"); fn(); show(); }; el.appendChild(x); return x; }
    (o.ideas || []).forEach(function (t) { btn($("tpIdeas"), t, function () { val = t.slice(0, max); }); });
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").concat(["'", "!"]).forEach(function (ch) {
      btn($("tpKeys"), ch, function () { if (val.length >= max) return; var up = !val || /[ ]$/.test(val); val += up ? ch : ch.toLowerCase(); });
    });
    btn($("tpKeys"), "Space", function () { if (val && val.length < max && !/ $/.test(val)) val += " "; }, "wide");
    btn($("tpKeys"), "\u232b", function () { val = val.slice(0, -1); }, "wide", "Delete a letter");
    btn($("tpKeys"), "Clear", function () { val = ""; }, "wide");
    var row = $("tpRow");
    var ok = document.createElement("button"); ok.className = "big pink"; ok.textContent = "Done"; ok.onclick = function () { CW.closeMsg(); CW.sfx("pick"); cb(val.trim()); };
    var no = document.createElement("button"); no.className = "pill"; no.textContent = "Cancel"; no.setAttribute("data-padback", "1"); no.onclick = function () { CW.closeMsg(); CW.sfx("back"); };
    row.appendChild(ok); row.appendChild(no); show(); $("ovMsg").classList.add("on");
  };
  // A wall of colors to pick from with buttons (the system color box cannot be worked with a controller). cb(hex)
  CW.pickColor = function (cur, cb, extra) {
    var b = $("msgBox"); b.innerHTML = '<h2>More colors</h2><div class="cgrid" id="cGrid"></div>';
    function hex(rgb) { return "#" + rgb.map(function (v) { v = Math.round(v).toString(16); return v.length < 2 ? "0" + v : v; }).join(""); }
    var cols = [], i, j, L = [.82, .64, .48, .32];
    for (j = 0; j < 4; j++) for (i = 0; i < 12; i++) cols.push(hex(hsl2rgb(i * 30, j === 0 ? .95 : .85, L[j])));
    ["#ffffff", "#d9dde2", "#a7b1b7", "#6b7480", "#3a3f48", "#000000", "#8b5a2b", "#5a3a22", "#f2c9a0", "#c98d5e", "#ba0c2f", "#12a5a5"].forEach(function (c) { cols.push(c); });
    cols.forEach(function (c) {
      var x = document.createElement("button"); x.style.background = c; x.setAttribute("aria-label", "Color " + c); if (c === cur) x.className = "sel";
      x.onclick = function () { CW.closeMsg(); CW.sfx("pick"); cb(c); }; $("cGrid").appendChild(x);
    });
    var row = document.createElement("div"); row.className = "row wrap"; if (extra) row.appendChild(extra);
    var no = document.createElement("button"); no.className = "pill"; no.textContent = "Close"; no.setAttribute("data-padback", "1"); no.onclick = function () { CW.closeMsg(); CW.sfx("back"); };
    row.appendChild(no); b.appendChild(row); $("ovMsg").classList.add("on");
  };
  CW.starsHTML = function (n, of) {
    var s = ""; for (var i = 0; i < (of || 3); i++) s += '<span class="st' + (i < n ? " on" : "") + '">&#9733;</span>'; return s;
  };
  // pause
  var pauseCb = null;
  CW.paused = false;
  CW.onPause = function (fn) { pauseCb = fn; };
  CW.pause = function (on) {
    CW.paused = on; $("ovPause").classList.toggle("on", on); if (pauseCb) pauseCb(on);
  };

  // ---------- small drawing helpers ----------
  CW.rr = function (x, a, b, w, h, r) {
    x.beginPath(); x.moveTo(a + r, b); x.lineTo(a + w - r, b); x.quadraticCurveTo(a + w, b, a + w, b + r); x.lineTo(a + w, b + h - r);
    x.quadraticCurveTo(a + w, b + h, a + w - r, b + h); x.lineTo(a + r, b + h); x.quadraticCurveTo(a, b + h, a, b + h - r); x.lineTo(a, b + r); x.quadraticCurveTo(a, b, a + r, b); x.closePath();
  };
  CW.star = function (x, cx, cy, r, n, inner) {
    n = n || 5; inner = inner || .45; x.beginPath();
    for (var i = 0; i < n * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * inner : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    x.closePath();
  };
  CW.heart = function (x, cx, cy, r) {
    x.beginPath(); x.moveTo(cx, cy + r * .9);
    x.bezierCurveTo(cx - r * 1.5, cy - r * .1, cx - r * .7, cy - r * 1.1, cx, cy - r * .35);
    x.bezierCurveTo(cx + r * .7, cy - r * 1.1, cx + r * 1.5, cy - r * .1, cx, cy + r * .9); x.closePath();
  };
  CW.shade = function (hex, k) { // k<0 darker, k>0 lighter
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }
    return "rgb(" + f(r) + "," + f(g) + "," + f(b) + ")";
  };
  CW.softball = function (x, cx, cy, r) {
    x.save(); x.fillStyle = "#ffe23a"; x.strokeStyle = "#5a4a00"; x.lineWidth = Math.max(1, r * .1);
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.stroke();
    x.strokeStyle = "#e0332f"; x.lineWidth = Math.max(1, r * .12);
    x.beginPath(); x.arc(cx - r * 1.1, cy, r * .9, -.75, .75); x.stroke();
    x.beginPath(); x.arc(cx + r * 1.1, cy, r * .9, Math.PI - .75, Math.PI + .75); x.stroke(); x.restore();
  };
  // award ribbons / star / heart / trophy: real art if it exists, drawn otherwise
  CW.award = function (x, kind, cx, cy, r) {
    var im = CW.img("award-" + kind);
    if (im) { var w = r * 2 * im.width / im.height; x.drawImage(im, cx - w / 2, cy - r, w, r * 2); return; }
    var col = { blue: "#2f6fe8", red: "#e0332f", white: "#f4f4f4", star: "#ffd23f", heart: "#ff5fa2", trophy: "#f2b824" }[kind] || "#2f6fe8";
    x.save(); x.lineJoin = "round"; x.strokeStyle = "rgba(40,30,60,.65)"; x.lineWidth = Math.max(1.5, r * .07);
    if (kind === "star") { CW.star(x, cx, cy, r); x.fillStyle = col; x.fill(); x.stroke(); }
    else if (kind === "heart") { CW.heart(x, cx, cy, r); x.fillStyle = col; x.fill(); x.stroke(); }
    else if (kind === "trophy") {
      x.fillStyle = col;
      x.beginPath(); x.moveTo(cx - r * .55, cy - r * .85); x.lineTo(cx + r * .55, cy - r * .85);
      x.quadraticCurveTo(cx + r * .5, cy + r * .1, cx + r * .12, cy + r * .2); x.lineTo(cx + r * .12, cy + r * .55); x.lineTo(cx + r * .45, cy + r * .6);
      x.lineTo(cx + r * .45, cy + r * .9); x.lineTo(cx - r * .45, cy + r * .9); x.lineTo(cx - r * .45, cy + r * .6); x.lineTo(cx - r * .12, cy + r * .55);
      x.lineTo(cx - r * .12, cy + r * .2); x.quadraticCurveTo(cx - r * .5, cy + r * .1, cx - r * .55, cy - r * .85); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.arc(cx - r * .62, cy - r * .45, r * .25, 1.2, 4.6); x.stroke(); x.beginPath(); x.arc(cx + r * .62, cy - r * .45, r * .25, -1.5, 1.9); x.stroke();
      CW.softball(x, cx, cy - r * .42, r * .24);
    } else {
      x.fillStyle = col;
      x.beginPath(); x.moveTo(cx - r * .32, cy + r * .1); x.lineTo(cx - r * .5, cy + r); x.lineTo(cx - r * .2, cy + r * .8); x.lineTo(cx, cy + r * .95);
      x.lineTo(cx + r * .2, cy + r * .8); x.lineTo(cx + r * .5, cy + r); x.lineTo(cx + r * .32, cy + r * .1); x.closePath(); x.fill(); x.stroke();
      x.beginPath();
      for (var i = 0; i < 24; i++) { var a = i * Math.PI / 12, q = r * (i % 2 ? .52 : .62); x.lineTo(cx + Math.cos(a) * q, cy - r * .3 + Math.sin(a) * q); }
      x.closePath(); x.fill(); x.stroke();
      x.fillStyle = kind === "white" ? "#fff" : CW.shade(col, .35); x.beginPath(); x.arc(cx, cy - r * .3, r * .36, 0, 7); x.fill(); x.stroke();
      x.fillStyle = kind === "white" ? "#c9a400" : "#fff"; CW.star(x, cx, cy - r * .3, r * .22); x.fill();
    }
    x.restore();
  };
  CW.rand = function (a, b) { return a + Math.random() * (b - a); };
  CW.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  CW.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  CW.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  // fit a canvas to its CSS box at device resolution (capped)
  CW.fit = function (cv, maxDpr) {
    var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, maxDpr || 2);
    var w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return d;
  };
  // swatch rows used by My Style, the studio and the salon
  CW.swatches = function (el, list, sel, cb, colorOf) {
    el.innerHTML = "";
    list.forEach(function (it, i) {
      var b = document.createElement("button"); b.className = "swb" + (i === sel ? " sel" : ""); b.style.background = colorOf(it, i);
      b.setAttribute("aria-label", it[0] || String(it)); b.title = it[0] || "";
      b.onclick = function () { CW.sfx("tap"); cb(i); };
      el.appendChild(b);
    });
  };
  // keep the page from scrolling or zooming under a game
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); });
  document.addEventListener("contextmenu", function (e) { if (e.target.tagName === "CANVAS") e.preventDefault(); });
  document.addEventListener("touchmove", function (e) {
    var t = e.target;
    while (t && t !== document.body) { if (t.classList && (t.classList.contains("scrolly") || t.classList.contains("gal-scroll") || t.classList.contains("panel"))) return; t = t.parentNode; }
    e.preventDefault();
  }, { passive: false });
})();

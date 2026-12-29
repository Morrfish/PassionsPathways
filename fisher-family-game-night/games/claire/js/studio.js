// Claire's World, challenge 2: Art Studio and Gallery. A real drawing tool, judging, framing, hanging, and drawing against friends.
(function () {
  "use strict";
  var $ = CW.$, clamp = CW.clamp;
  var PW = 800, PH = 600;
  var paper = $("paper"), px = paper.getContext("2d", { willReadFrequently: true });
  var stroke = $("stroke"), sx = stroke.getContext("2d");
  var wrap = $("paperWrap");

  var TOOLS = [
    { id: "pencil", name: "Pencil", alpha: .85 }, { id: "marker", name: "Marker", alpha: .6 }, { id: "brush", name: "Brush", alpha: 1 },
    { id: "water", name: "Water", alpha: .5 }, { id: "spray", name: "Spray", alpha: 1 }, { id: "fill", name: "Fill", alpha: 1 },
    { id: "eraser", name: "Eraser", alpha: 1 }, { id: "stamp", name: "Stamps", alpha: 1 }];
  var COLORS = ["#111111", "#6b6b6b", "#ffffff", "#8b4a1e", "#c9691c", "#e0332f", "#ba0c2f", "#ff7a1a", "#ffd23f", "#7bd13c", "#1c9a55", "#12a5a5",
    "#3aa0f0", "#2f4fd8", "#8a4fe0", "#ff3e8f", "#ffb3d1", "#f2c9a0"];
  var SIZES = [3, 7, 13, 22];
  var STAMPS = ["star", "heart", "flower", "softball", "paw", "smiley", "sparkle", "bolt"];
  var LEVELS = CW.ART_LEVELS = [
    { name: "Sketch Day", desc: "Pencil drawings: your pet and a snack.", tools: ["pencil", "eraser"], bonus: 18, tasks: [
      { subject: "Draw your pet", hint: "Toby the orange tabby cat!", ideas: ["Toby", "Sleepy Toby", "My Cat"] },
      { subject: "Draw your favorite snack", hint: "Pencils only today.", ideas: ["Snack Time", "Yum!", "My Favorite"] }] },
    { name: "Color Pop", desc: "Markers, stamps and bright colors.", tools: ["marker", "fill", "stamp", "eraser"], bonus: 5, tasks: [
      { subject: "A rainbow ice cream cone", hint: "As bright as you can!", ideas: ["Rainbow Scoop", "Sweet Treat"] },
      { subject: "A softball glove and ball", twist: "three", ideas: ["Game Day", "Play Ball"] }] },
    { name: "Paint It", desc: "Brushes and watercolor landscapes.", tools: ["brush", "water", "spray", "eraser"], bonus: 5, tasks: [
      { subject: "A sunset over the fields", twist: "half", starter: "land", ideas: ["Ohio Sunset", "Golden Fields"] },
      { subject: "A lake with trees", twist: "time", time: 120, ideas: ["Quiet Lake", "Summer Day"] }] },
    { name: "Portrait Time", desc: "Paint someone in the family.", portrait: true, tasks: [
      { subject: "Paint a portrait", twist: "half", starter: "face", ideas: ["My Family", "Best Smile"] }] },
    { name: "The Big Show", desc: "Three pictures, judged for the blue ribbon!", show: true, tasks: [
      { subject: "Your dream bedroom", twist: "three", ideas: ["Dream Room"] },
      { subject: "A butterfly", twist: "half", starter: "butterfly", ideas: ["Flutter", "Butterfly Garden"] },
      { subject: "Fireworks over the backyard", twist: "time", time: 100, ideas: ["Boom!", "Summer Night"] }] }
  ];
  var PARTY_SUBJECTS = ["A silly monster", "The best pizza ever", "Toby the cat in a hat", "A house on the moon", "A superhero dog", "Your dream vacation",
    "A giant ice cream sundae", "A softball game", "A robot chef", "The fanciest hairdo", "A dragon having a picnic", "Our family car going to space"];
  var TWIST = { three: "Twist: only three colors!", time: "Twist: beat the clock!", half: "Twist: finish the picture!" };

  var A = null; // the open drawing session

  // ---------- tool and stamp icons ----------
  function icon(id, cv) {
    var c = cv.getContext("2d"), im = CW.img("atool-" + id); c.clearRect(0, 0, 60, 60);
    if (im) { c.drawImage(im, 2, 2, 56, 56); return; }
    c.save(); c.lineWidth = 3; c.strokeStyle = "#23314a"; c.lineJoin = "round"; c.lineCap = "round";
    function stick(col, tip, w) { // a tool held at an angle
      c.translate(30, 30); c.rotate(-Math.PI / 4);
      c.fillStyle = col; CW.rr(c, -w / 2, -24, w, 34, 2); c.fill(); c.stroke(); tip();
    }
    if (id === "pencil") stick("#ffd23f", function () { c.fillStyle = "#f2c9a0"; c.beginPath(); c.moveTo(-5, 10); c.lineTo(5, 10); c.lineTo(0, 24); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#111"; c.beginPath(); c.moveTo(-2, 19); c.lineTo(2, 19); c.lineTo(0, 24); c.fill(); c.fillStyle = "#ff8fb5"; c.fillRect(-5, -24, 10, 6); c.strokeRect(-5, -24, 10, 6); }, 10);
    else if (id === "marker") stick("#12a5a5", function () { c.fillStyle = "#fff"; CW.rr(c, -4, 10, 8, 7, 1); c.fill(); c.stroke(); c.fillStyle = "#ff3e8f"; CW.rr(c, -3, 17, 6, 8, 2); c.fill(); c.stroke(); }, 13);
    else if (id === "brush") stick("#c9691c", function () { c.fillStyle = "#b9c2cc"; c.fillRect(-5, 8, 10, 6); c.strokeRect(-5, 8, 10, 6); c.fillStyle = "#e0332f"; c.beginPath(); c.moveTo(-6, 14); c.lineTo(6, 14); c.quadraticCurveTo(5, 24, 0, 27); c.quadraticCurveTo(-5, 24, -6, 14); c.fill(); c.stroke(); }, 7);
    else if (id === "water") { stick("#8a4fe0", function () { c.fillStyle = "#b9c2cc"; c.fillRect(-4, 8, 8, 5); c.strokeRect(-4, 8, 8, 5); c.fillStyle = "#3aa0f0"; c.beginPath(); c.moveTo(-7, 13); c.lineTo(7, 13); c.quadraticCurveTo(8, 23, 0, 27); c.quadraticCurveTo(-8, 23, -7, 13); c.fill(); c.stroke(); }, 6);
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#6cc5ff"; c.beginPath(); c.moveTo(47, 8); c.quadraticCurveTo(56, 20, 47, 23); c.quadraticCurveTo(38, 20, 47, 8); c.fill(); c.stroke(); }
    else if (id === "spray") { c.fillStyle = "#ff3e8f"; CW.rr(c, 20, 22, 24, 32, 5); c.fill(); c.stroke(); c.fillStyle = "#23314a"; c.fillRect(26, 12, 12, 10); c.fillStyle = "#12a5a5";
      [[12, 8], [6, 14], [14, 17], [8, 22], [17, 11]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 2, 0, 7); c.fill(); }); }
    else if (id === "fill") { c.translate(30, 30); c.rotate(.5); c.fillStyle = "#b9c2cc"; c.beginPath(); c.moveTo(-14, -12); c.lineTo(14, -12); c.lineTo(10, 14); c.lineTo(-10, 14); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.arc(0, -12, 15, Math.PI, 0); c.stroke(); c.fillStyle = "#3aa0f0"; c.beginPath(); c.moveTo(13, -10); c.quadraticCurveTo(28, -6, 24, 12); c.quadraticCurveTo(18, 2, 12, 0); c.closePath(); c.fill(); c.stroke(); }
    else if (id === "eraser") { c.translate(30, 30); c.rotate(-.5); c.fillStyle = "#ff8fb5"; CW.rr(c, -20, -10, 40, 20, 5); c.fill(); c.stroke(); c.fillStyle = "#3aa0f0"; CW.rr(c, -20, -10, 16, 20, 5); c.fill(); c.stroke(); }
    else if (id === "stamp") { c.fillStyle = "#8b4a1e"; CW.rr(c, 22, 6, 16, 22, 6); c.fill(); c.stroke(); c.fillStyle = "#c9691c"; CW.rr(c, 12, 28, 36, 12, 4); c.fill(); c.stroke(); c.fillStyle = "#ff3e8f"; CW.star(c, 30, 50, 8); c.fill(); }
    c.restore();
  }
  CW.artIcon = icon;
  function drawStamp(c, id, cx, cy, r, col) {
    c.save(); c.fillStyle = col; c.strokeStyle = "rgba(30,30,50,.75)"; c.lineWidth = Math.max(1.5, r * .09); c.lineJoin = "round";
    if (id === "star") { CW.star(c, cx, cy, r); c.fill(); c.stroke(); }
    else if (id === "heart") { CW.heart(c, cx, cy, r); c.fill(); c.stroke(); }
    else if (id === "flower") { for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; c.beginPath(); c.arc(cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, r * .38, 0, 7); c.fill(); c.stroke(); } c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(cx, cy, r * .34, 0, 7); c.fill(); c.stroke(); }
    else if (id === "softball") CW.softball(c, cx, cy, r);
    else if (id === "paw") { c.beginPath(); c.ellipse(cx, cy + r * .3, r * .55, r * .45, 0, 0, 7); c.fill(); c.stroke(); [-.62, -.22, .22, .62].forEach(function (o, i) { c.beginPath(); c.ellipse(cx + o * r, cy - r * (i % 3 ? .5 : .25), r * .2, r * .26, 0, 0, 7); c.fill(); c.stroke(); }); }
    else if (id === "smiley") { c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#23314a"; c.beginPath(); c.arc(cx - r * .35, cy - r * .2, r * .12, 0, 7); c.arc(cx + r * .35, cy - r * .2, r * .12, 0, 7); c.fill(); c.lineWidth = Math.max(1.5, r * .12); c.beginPath(); c.arc(cx, cy + r * .05, r * .55, .35, Math.PI - .35); c.stroke(); }
    else if (id === "sparkle") { CW.star(c, cx, cy, r, 4, .28); c.fill(); c.stroke(); }
    else if (id === "bolt") { c.beginPath(); c.moveTo(cx + r * .2, cy - r); c.lineTo(cx - r * .6, cy + r * .1); c.lineTo(cx - r * .05, cy + r * .1); c.lineTo(cx - r * .25, cy + r); c.lineTo(cx + r * .6, cy - r * .2); c.lineTo(cx + r * .05, cy - r * .2); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  }
  CW.drawStamp = drawStamp;

  // ---------- starters for "finish the picture" ----------
  function starter(kind) {
    px.save(); px.strokeStyle = "#3a3a44"; px.lineWidth = 5; px.lineCap = "round"; px.lineJoin = "round";
    if (kind === "land") {
      px.beginPath(); px.moveTo(0, 390); px.bezierCurveTo(200, 350, 380, 410, 560, 380); px.bezierCurveTo(660, 362, 740, 380, 800, 370); px.stroke();
      px.beginPath(); px.arc(400, 382, 80, Math.PI, 0); px.stroke();
    } else if (kind === "face") {
      px.beginPath(); px.ellipse(400, 280, 150, 190, 0, 0, 7); px.stroke();
      px.beginPath(); px.moveTo(340, 462); px.lineTo(335, 520); px.moveTo(460, 462); px.lineTo(465, 520); px.stroke();
      px.beginPath(); px.moveTo(120, 600); px.quadraticCurveTo(150, 520, 335, 520); px.moveTo(680, 600); px.quadraticCurveTo(650, 520, 465, 520); px.stroke();
    } else if (kind === "butterfly") {
      px.beginPath(); px.ellipse(400, 300, 16, 110, 0, 0, 7); px.stroke();
      px.beginPath(); px.moveTo(396, 195); px.quadraticCurveTo(370, 130, 330, 120); px.moveTo(404, 195); px.quadraticCurveTo(430, 130, 470, 120); px.stroke();
      px.beginPath(); px.moveTo(386, 250); px.bezierCurveTo(300, 80, 110, 110, 150, 250); px.bezierCurveTo(160, 300, 300, 310, 386, 290); px.stroke();
      px.beginPath(); px.moveTo(386, 310); px.bezierCurveTo(280, 320, 170, 380, 220, 460); px.bezierCurveTo(270, 520, 370, 440, 388, 360); px.stroke();
      px.beginPath(); px.arc(240, 210, 30, 0, 7); px.stroke(); px.beginPath(); px.arc(280, 410, 22, 0, 7); px.stroke();
    }
    px.restore();
  }

  // ---------- the studio ----------
  function buildUI() {
    var t = A.task, tools = t.tools || TOOLS.map(function (q) { return q.id; }), el = $("artTools"); el.innerHTML = "";
    TOOLS.forEach(function (T) {
      if (tools.indexOf(T.id) < 0) return;
      var b = document.createElement("button"), c = document.createElement("canvas"); c.width = c.height = 60; icon(T.id, c);
      b.className = "tool" + (A.tool === T.id ? " sel" : ""); b.dataset.tool = T.id; b.appendChild(c); b.appendChild(document.createTextNode(T.name));
      b.onclick = function () { A.tool = T.id; CW.sfx("tap"); buildUI(); };
      el.appendChild(b);
    });
    el = $("artSizes"); el.innerHTML = "";
    SIZES.forEach(function (s, i) {
      var b = document.createElement("button"); b.className = "szb" + (A.size === i ? " sel" : ""); b.setAttribute("aria-label", "Size " + (i + 1));
      b.innerHTML = '<i style="width:' + (5 + i * 6) + "px;height:" + (5 + i * 6) + 'px"></i>'; b.onclick = function () { A.size = i; CW.sfx("tap"); buildUI(); }; el.appendChild(b);
    });
    el = $("artStamps"); el.hidden = A.tool !== "stamp"; el.innerHTML = "";
    if (A.tool === "stamp") STAMPS.forEach(function (s) {
      var b = document.createElement("button"), c = document.createElement("canvas"); c.width = c.height = 60; drawStamp(c.getContext("2d"), s, 30, 30, 22, A.color);
      b.className = "stb" + (A.stamp === s ? " sel" : ""); b.setAttribute("aria-label", s + " stamp"); b.appendChild(c); b.onclick = function () { A.stamp = s; CW.sfx("tap"); buildUI(); }; el.appendChild(b);
    });
    el = $("artColors"); el.innerHTML = "";
    A.palette.forEach(function (col) {
      var b = document.createElement("button"); b.className = "colb" + (A.color === col ? " sel" : ""); b.style.background = col; b.setAttribute("aria-label", "Color " + col);
      b.onclick = function () { A.color = col; CW.sfx("tap"); buildUI(); }; el.appendChild(b);
    });
    if (t.twist !== "three") {
      // any color at all: a wall of color buttons (works with a controller), and inside it the device's own color box
      var more = document.createElement("button"), custom = A.palette.indexOf(A.color) < 0; more.className = "colb colmore" + (custom ? " sel" : ""); more.title = "More colors"; more.setAttribute("aria-label", "More colors");
      if (custom) more.style.boxShadow = "0 0 0 5px " + A.color;
      more.onclick = function () {
        CW.sfx("tap");
        var lab = document.createElement("label"); lab.className = "colany"; lab.title = "Any color"; lab.setAttribute("aria-label", "Pick any color");
        var inp = document.createElement("input"); inp.type = "color"; inp.value = /^#[0-9a-f]{6}$/i.test(A.color) ? A.color : "#ff3e8f";
        inp.oninput = function () { A.color = inp.value; lab.style.boxShadow = "0 0 0 5px " + inp.value; };
        inp.onchange = function () { A.color = inp.value; CW.closeMsg(); buildUI(); };
        lab.appendChild(inp);
        CW.pickColor(A.color, function (c) { A.color = c; buildUI(); }, lab);
        var cl = $("msgBox").querySelector("[data-padback]"); if (cl) cl.addEventListener("click", buildUI);
      };
      el.appendChild(more);
    }
    var T2 = toolOf(A.tool); stroke.style.opacity = T2.alpha;
  }
  // for the phone drawing screen (js/phone.js): what is in hand right now, and the paper itself
  CW.artPeek = function () { return A ? { tool: A.tool, color: A.color, size: SIZES[A.size], alpha: toolOf(A.tool).alpha, seat: A.task.seat || 0, paper: paper, stroke: stroke, wrap: wrap, w: PW, h: PH } : null; };
  function toolOf(id) { for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === id) return TOOLS[i]; return TOOLS[0]; }

  // task: {subject, hint, tools, twist, time, starter, face, by}; cb(resultCanvas, stats)
  function openStudio(task, cb, quit) {
    var pal = COLORS;
    if (task.twist === "three") pal = CW.shuffle(["#e0332f", "#ff7a1a", "#ffd23f", "#1c9a55", "#12a5a5", "#2f4fd8", "#8a4fe0", "#ff3e8f", "#8b4a1e"]).slice(0, 3).concat(["#111111"]).slice(0, 3);
    var tools = task.tools || TOOLS.map(function (q) { return q.id; });
    A = { task: task, cb: cb, quit: quit, tool: tools[0], size: 1, color: pal[0], stamp: "star", palette: pal, undo: [], strokes: 0, colors: {}, toolsUsed: {}, t0: Date.now(), left: task.time || 0, down: null };
    if (task.twist !== "three" && A.tool !== "pencil") A.color = "#ff3e8f";
    px.globalAlpha = 1; px.globalCompositeOperation = "source-over"; px.fillStyle = "#fff"; px.fillRect(0, 0, PW, PH);
    sx.clearRect(0, 0, PW, PH);
    if (task.starter) starter(task.starter);
    var sub = "<div>" + task.subject + (task.by ? " <small>(" + task.by + ")</small>" : "") + "</div>";
    var h = task.twist ? TWIST[task.twist] : task.hint;
    if (h) sub += "<small>" + h + "</small>";
    $("artSubject").innerHTML = (task.face && CW.has("face-" + task.face) ? '<img src="' + CW.url("face-" + task.face) + '" alt="" style="height:40px;float:left;margin-right:8px">' : "") + sub;
    $("artTimer").hidden = !task.time; tickTimer(true);
    var bg = CW.has("bg-studio") ? "url(" + CW.url("bg-studio") + ")" : "none"; $("scr-art").style.backgroundImage = bg;
    CW.show("art"); buildUI();
    CW.onPause(null);
  }
  CW.openStudio = openStudio;
  function tickTimer(init) {
    if (!A || !A.task.time) return;
    var s = Math.max(0, Math.ceil(A.left)), el = $("artTimer");
    el.textContent = Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60; el.classList.toggle("low", s <= 10);
    if (!init && s <= 10 && s > 0) CW.sfx("tick");
  }
  setInterval(function () {
    if (!A || !A.task.time || CW.screen() !== "art" || CW.paused || $("ovMsg").classList.contains("on")) return;
    A.left -= .25; if (Math.abs(A.left - Math.round(A.left)) < .01) tickTimer();
    if (A.left <= 0) { CW.toast("Time's up! Brushes down!"); finish(true); }
  }, 250);

  function pushUndo() { A.undo.push(px.getImageData(0, 0, PW, PH)); if (A.undo.length > 12) A.undo.shift(); }
  function pos(e) { var r = wrap.getBoundingClientRect(); return { x: (e.clientX - r.left - wrap.clientLeft) * PW / wrap.clientWidth, y: (e.clientY - r.top - wrap.clientTop) * PH / wrap.clientHeight, t: e.timeStamp }; }
  function used() { A.strokes++; A.toolsUsed[A.tool] = 1; if (A.tool !== "eraser") A.colors[A.color] = 1; }

  function dot(p) { // one touch-down mark
    var s = SIZES[A.size], c = A.color, D = A.down;
    sx.fillStyle = sx.strokeStyle = A.tool === "eraser" ? "#fff" : c; sx.lineCap = sx.lineJoin = "round";
    switch (A.tool) {
      case "pencil": sx.beginPath(); sx.arc(p.x, p.y, (1 + s * .25) / 2, 0, 7); sx.fill(); break;
      case "marker": sx.beginPath(); sx.arc(p.x, p.y, (s * 1.6 + 3) / 2, 0, 7); sx.fill(); break;
      case "brush": D.w = s * 1.3 + 2; sx.beginPath(); sx.arc(p.x, p.y, D.w / 2, 0, 7); sx.fill(); break;
      case "eraser": sx.beginPath(); sx.arc(p.x, p.y, (s * 2.2 + 6) / 2, 0, 7); sx.fill(); break;
      case "water": wash(p.x, p.y, s * 2 + 8, c); break;
      case "spray": spritz(p.x, p.y, s * 2.2 + 8, c); break;
      case "stamp": drawStamp(sx, A.stamp, p.x, p.y, s * 2.5 + 12, c); CW.sfx("stamp"); break;
    }
  }
  function wash(wx, wy, r, c) {
    var g = sx.createRadialGradient(wx, wy, r * .15, wx, wy, r); g.addColorStop(0, c); g.addColorStop(.7, c); g.addColorStop(1, "rgba(255,255,255,0)");
    sx.globalAlpha = .16; sx.fillStyle = g; sx.beginPath(); sx.arc(wx, wy, r, 0, 7); sx.fill(); sx.globalAlpha = 1;
  }
  function spritz(wx, wy, r, c) {
    sx.fillStyle = c;
    for (var i = 0; i < 16; i++) { var a = Math.random() * 7, d = Math.sqrt(Math.random()) * r; sx.fillRect(wx + Math.cos(a) * d, wy + Math.sin(a) * d, 1 + Math.random() * 1.6, 1 + Math.random() * 1.6); }
  }
  function seg(p) { // extend the stroke to p, smoothed through midpoints
    var D = A.down, a = D.last, s = SIZES[A.size], dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy);
    if (d < .6) return;
    var mid = { x: (a.x + p.x) / 2, y: (a.y + p.y) / 2 }, from = D.mid || a;
    sx.lineCap = sx.lineJoin = "round"; sx.strokeStyle = sx.fillStyle = A.tool === "eraser" ? "#fff" : A.color;
    function curve(w) { sx.lineWidth = w; sx.beginPath(); sx.moveTo(from.x, from.y); sx.quadraticCurveTo(a.x, a.y, mid.x, mid.y); sx.stroke(); }
    switch (A.tool) {
      case "pencil": curve(1 + s * .25); break;
      case "marker": curve(s * 1.6 + 3); break;
      case "eraser": curve(s * 2.2 + 6); break;
      case "brush":
        var v = d / Math.max(1, p.t - a.t), target = (s * 1.3 + 2) * (1.35 - clamp(v / 1.6, 0, .8));
        D.w += (target - D.w) * .35; curve(D.w); break;
      case "water":
        var r = s * 2 + 8, n = Math.max(1, Math.round(d / (r * .3)));
        for (var i = 1; i <= n; i++) wash(a.x + dx * i / n, a.y + dy * i / n, r, A.color); break;
      case "spray":
        var n2 = Math.max(1, Math.round(d / 8)); for (var j = 1; j <= n2; j++) spritz(a.x + dx * j / n2, a.y + dy * j / n2, s * 2.2 + 8, A.color); break;
      case "stamp":
        D.acc = (D.acc || 0) + d; var gap = (s * 2.5 + 12) * 2.1;
        if (D.acc > gap) { D.acc = 0; drawStamp(sx, A.stamp, p.x, p.y, s * 2.5 + 12, A.color); } break;
    }
    D.mid = mid; D.last = p;
  }
  function commit() {
    px.save(); px.globalAlpha = toolOf(A.tool).alpha; px.drawImage(stroke, 0, 0); px.restore(); sx.clearRect(0, 0, PW, PH);
  }
  function hexRGB(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function flood(fx, fy, col) {
    fx = Math.floor(fx); fy = Math.floor(fy); if (fx < 0 || fy < 0 || fx >= PW || fy >= PH) return;
    var d = px.getImageData(0, 0, PW, PH), p = d.data, i0 = (fy * PW + fx) * 4, r0 = p[i0], g0 = p[i0 + 1], b0 = p[i0 + 2], c = hexRGB(col), tol = 58;
    if (Math.abs(r0 - c[0]) + Math.abs(g0 - c[1]) + Math.abs(b0 - c[2]) < 6) return;
    var seen = new Uint8Array(PW * PH), st = [fx, fy];
    function ok(i) { var q = i * 4; return !seen[i] && Math.abs(p[q] - r0) + Math.abs(p[q + 1] - g0) + Math.abs(p[q + 2] - b0) <= tol; }
    while (st.length) {
      var y = st.pop(), x0 = st.pop(), xl = x0, xr = x0, row = y * PW;
      if (!ok(row + x0)) continue;
      while (xl > 0 && ok(row + xl - 1)) xl--; while (xr < PW - 1 && ok(row + xr + 1)) xr++;
      for (var xx = xl; xx <= xr; xx++) { var q = (row + xx) * 4; seen[row + xx] = 1; p[q] = c[0]; p[q + 1] = c[1]; p[q + 2] = c[2]; p[q + 3] = 255; }
      for (var dy = -1; dy <= 1; dy += 2) { var ny = y + dy; if (ny < 0 || ny >= PH) continue; var run = false;
        for (xx = xl; xx <= xr; xx++) { var o = ok(ny * PW + xx); if (o && !run) { st.push(xx, ny); run = true; } else if (!o) run = false; } }
    }
    // soften the edge: also colour the 1px ring of anti-aliased pixels around the filled area
    for (var i = 0; i < PW * PH; i++) if (seen[i] === 1) {
      var nb = [i - 1, i + 1, i - PW, i + PW];
      for (var k = 0; k < 4; k++) { var j = nb[k]; if (j >= 0 && j < PW * PH && !seen[j]) { var q2 = j * 4, far = Math.abs(p[q2] - r0) + Math.abs(p[q2 + 1] - g0) + Math.abs(p[q2 + 2] - b0);
        if (far < 330) { var m = far / 330; p[q2] = p[q2] * m + c[0] * (1 - m); p[q2 + 1] = p[q2 + 1] * m + c[1] * (1 - m); p[q2 + 2] = p[q2 + 2] * m + c[2] * (1 - m); seen[j] = 2; } } }
    }
    px.putImageData(d, 0, 0);
  }
  var sprayT = 0;
  wrap.addEventListener("pointerdown", function (e) {
    if (!A || A.down || CW.paused) return; e.preventDefault();
    try { wrap.setPointerCapture(e.pointerId); } catch (er) {}
    var p = pos(e);
    if (A.tool === "fill") { pushUndo(); flood(p.x, p.y, A.color); used(); CW.sfx("fill"); return; }
    pushUndo(); A.down = { id: e.pointerId, last: p, mid: null }; dot(p); used();
    if (A.tool === "spray") { CW.sfx("spray"); clearInterval(sprayT); sprayT = setInterval(function () { if (A && A.down) { spritz(A.down.last.x, A.down.last.y, SIZES[A.size] * 2.2 + 8, A.color); } }, 40); }
  });
  wrap.addEventListener("pointermove", function (e) {
    if (!A || !A.down || e.pointerId !== A.down.id) return; e.preventDefault();
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    if (evs && evs.length) for (var i = 0; i < evs.length; i++) seg(pos(evs[i])); else seg(pos(e));
  });
  function up(e) {
    if (!A || !A.down || (e && e.pointerId !== A.down.id)) return;
    var D = A.down;
    if (D.mid && A.tool !== "water" && A.tool !== "spray" && A.tool !== "stamp") { // finish the last half segment
      sx.lineCap = "round"; sx.strokeStyle = A.tool === "eraser" ? "#fff" : A.color; sx.lineWidth = A.tool === "brush" ? D.w : A.tool === "pencil" ? 1 + SIZES[A.size] * .25 : A.tool === "marker" ? SIZES[A.size] * 1.6 + 3 : SIZES[A.size] * 2.2 + 6;
      sx.beginPath(); sx.moveTo(D.mid.x, D.mid.y); sx.lineTo(D.last.x, D.last.y); sx.stroke();
    }
    clearInterval(sprayT); A.down = null; commit();
  }
  wrap.addEventListener("pointerup", up); wrap.addEventListener("pointercancel", up); wrap.addEventListener("lostpointercapture", up);
  $("artUndo").onclick = function () { if (!A) return; if (A.undo.length) { px.putImageData(A.undo.pop(), 0, 0); CW.sfx("back"); } else CW.toast("Nothing to undo"); };
  $("artClear").onclick = function () {
    if (!A) return;
    CW.msg("<h2>Start over?</h2><p>This wipes the paper clean.</p>", [["Yes, clear it", function () { pushUndo(); px.fillStyle = "#fff"; px.fillRect(0, 0, PW, PH); if (A.task.starter) starter(A.task.starter); }, "pink"], ["Keep drawing"]]);
  };
  $("artDone").onclick = function () { finish(false); };
  window.addEventListener("keydown", function (e) {
    if (CW.screen() !== "art" || !A) return;
    if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); $("artUndo").click(); }
    else if (e.key === "Escape") CW.pause(!CW.paused);
  });

  function measure() {
    var d = px.getImageData(0, 0, PW, PH).data, n = 0, tot = 0;
    for (var i = 0; i < d.length; i += 4 * 7) { tot++; if (d[i] < 242 || d[i + 1] < 242 || d[i + 2] < 242) n++; }
    return n / tot;
  }
  function finish(forced) {
    if (!A) return; if (A.down) up();
    var cover = measure(), t = A.task, base = t.starter ? .035 : 0;
    if (!forced && (A.strokes < 2 || cover - base < .004)) { CW.toast("Draw something first!"); return; }
    var secs = (Date.now() - A.t0) / 1000, k = Object.keys(A.colors).length;
    var pts = Math.min(40, Math.max(0, cover - base) * 170) + Math.min(25, A.strokes * 1.2) + Math.min(20, k * (t.twist === "three" ? 7 : 5)) + Math.min(15, secs / 3) + (t.bonus || 0);
    var ribbon = pts >= 58 ? "blue" : pts >= 34 ? "red" : A.strokes >= 1 ? "white" : null;
    var out = document.createElement("canvas"); out.width = 640; out.height = 480; out.getContext("2d").drawImage(paper, 0, 0, 640, 480);
    var cb = A.cb, stats = { cover: cover, strokes: A.strokes, colors: k, secs: secs, pts: pts, ribbon: ribbon };
    A = null; CW.sfx("pick"); cb(out, stats);
  }
  CW.artDebug = function () { return A; };

  // ---------- frames ----------
  var FRAMES = CW.FRAMES = [["Gold", "#e8b923"], ["Black", "#1d1d24"], ["White", "#fbfbf6"], ["Wood", "#a8692f"], ["Pink glitter", "#ff5fa2"], ["Teal flowers", "#12a5a5"]];
  // draw `pic` inside frame f so the whole thing fills the box (bx,by,bw,bh)
  CW.framed = function (c, pic, f, bx, by, bw, bh, ribbon) {
    var im = CW.img("frame-" + f), t = Math.round(bw * .075);
    c.save();
    if (im) { // the real frame: its opening was measured by cut_art.py (fractions of the picture)
      var m = (window.CLAIRE_META || {})["frame-" + f] || [.11, .13, .89, .87], e = .012, ox = bx + bw * (m[0] - e), oy = by + bh * (m[1] - e), ow = bw * (m[2] - m[0] + e * 2), oh = bh * (m[3] - m[1] + e * 2);
      c.fillStyle = "#fff"; c.fillRect(ox, oy, ow, oh); if (pic) c.drawImage(pic, ox, oy, ow, oh);
      c.shadowColor = "rgba(40,30,50,.35)"; c.shadowBlur = bw * .02; c.shadowOffsetY = bw * .012; c.drawImage(im, bx, by, bw, bh); c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0; }
    else {
      var col = FRAMES[f][1];
      c.fillStyle = col; c.fillRect(bx, by, bw, bh);
      if (f === 0) { var g = c.createLinearGradient(bx, by, bx + bw, by + bh); g.addColorStop(0, "#fff1a8"); g.addColorStop(.3, "#e8b923"); g.addColorStop(.6, "#b98510"); g.addColorStop(1, "#f6d458"); c.fillStyle = g; c.fillRect(bx, by, bw, bh);
        c.strokeStyle = "#8a6208"; c.lineWidth = Math.max(1, t * .12); c.strokeRect(bx + t * .3, by + t * .3, bw - t * .6, bh - t * .6);
        c.fillStyle = "#fff6c9"; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q) { c.beginPath(); c.arc(bx + t * .5 + q[0] * (bw - t), by + t * .5 + q[1] * (bh - t), t * .22, 0, 7); c.fill(); }); }
      if (f === 3) { c.strokeStyle = "rgba(80,40,10,.35)"; c.lineWidth = 1; for (var i = 1; i < 5; i++) { c.strokeRect(bx + t * i / 5, by + t * i / 5, bw - t * i * .4, bh - t * i * .4); } }
      if (f === 4) { for (var j = 0; j < 90; j++) { var a = (j * 97 % 100) / 100, b2 = (j * 57 % 100) / 100, side = j % 4, gx = side < 2 ? bx + a * bw : bx + (side === 2 ? b2 * t : bw - b2 * t), gy = side < 2 ? by + (side === 0 ? b2 * t : bh - b2 * t) : by + a * bh;
        c.fillStyle = j % 3 ? "#fff" : "#ffe46b"; c.fillRect(gx, gy, Math.max(1, t * .12), Math.max(1, t * .12)); } }
      if (f === 5) { for (var k = 0; k < 14; k++) { var u = k / 14, per = (bw + bh) * 2, dd = u * per, fx2, fy2;
        if (dd < bw) { fx2 = bx + dd; fy2 = by + t / 2; } else if (dd < bw + bh) { fx2 = bx + bw - t / 2; fy2 = by + dd - bw; } else if (dd < bw * 2 + bh) { fx2 = bx + bw - (dd - bw - bh); fy2 = by + bh - t / 2; } else { fx2 = bx + t / 2; fy2 = by + bh - (dd - bw * 2 - bh); }
        drawStamp(c, "flower", fx2, fy2, t * .36, k % 2 ? "#ff8fb5" : "#fff"); } }
      c.strokeStyle = "rgba(30,25,45,.8)"; c.lineWidth = Math.max(1.5, bw * .008); c.strokeRect(bx, by, bw, bh);
      c.fillStyle = "#fff"; c.fillRect(bx + t, by + t, bw - 2 * t, bh - 2 * t);
      if (pic) c.drawImage(pic, bx + t, by + t, bw - 2 * t, bh - 2 * t);
      c.strokeRect(bx + t, by + t, bw - 2 * t, bh - 2 * t);
    }
    if (ribbon) CW.award(c, ribbon, bx + bw - t * .6, by + bh - t * .2, bw * .11);
    c.restore();
  };

  // ---------- gallery visitors (drawn; real art by name when it exists) ----------
  var PEOPLE = [{ art: "visitor-judge", coat: "#5b3fa8", hair: "#3a2a22", skin: "#f2c9a0", hat: 1 }, { art: "visitor-gasp", coat: "#ff7a1a", hair: "#7a3b12", skin: "#d9a070", mood: "o" },
    { art: "visitor-think", coat: "#2f8fe0", hair: "#222", skin: "#a8724a", mood: "h" }, { art: "visitor-clap", coat: "#1c9a55", hair: "#d9b24a", skin: "#f7d7b8" },
    { art: "visitor-kid", coat: "#ffd23f", hair: "#b0481e", skin: "#f2c9a0", kid: 1, mood: "o" },
    { art: "courtnee-admire", coat: "#ba0c2f", hair: "#555", skin: "#f0b890" }];   // 5: Uncle Courtnee (takes the thinking visitor's spot when his pictures are there)
  var UNCLE_SAYS = ["That's my niece!", "Claire, you did it again!", "I'm hanging this one at my house!", "Best one yet, kiddo!", "Now that is a Fisher original!"];
  function person(c, i, cx, feet, h, bob, art) {
    var P = PEOPLE[i], im = (art && CW.img(art)) || CW.img(P.art);
    if (im) { if (P.kid) h *= .8; var m = (window.CLAIRE_META || {})[art || P.art]; if (m) h *= m[1]; var w = h * im.width / im.height; c.drawImage(im, cx - (m ? m[0] : .5) * w, feet - h - bob, w, h); return; }
    if (P.kid) h *= .72;
    var u = h / 100; c.save(); c.translate(cx, feet - bob); c.scale(u, u); c.lineWidth = 2.2; c.strokeStyle = "#23314a"; c.lineJoin = "round";
    c.fillStyle = "#3a3f55"; CW.rr(c, -13, -32, 11, 31, 4); c.fill(); c.stroke(); CW.rr(c, 2, -32, 11, 31, 4); c.fill(); c.stroke();
    c.fillStyle = P.coat; c.beginPath(); c.moveTo(-17, -72); c.quadraticCurveTo(0, -80, 17, -72); c.lineTo(21, -28); c.lineTo(-21, -28); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = P.skin; c.beginPath(); c.arc(0, -86, 14, 0, 7); c.fill(); c.stroke();
    c.fillStyle = P.hair; c.beginPath(); c.arc(0, -90, 14.5, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(0, -94, -14, -88); c.fill();
    if (P.hat) { c.fillStyle = "#e0332f"; c.beginPath(); c.ellipse(3, -100, 16, 6, -.15, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#fff"; CW.rr(c, 14, -66, 15, 20, 2); c.fill(); c.stroke(); }
    c.fillStyle = "#23314a"; c.beginPath(); c.arc(-5, -87, 1.7, 0, 7); c.arc(5, -87, 1.7, 0, 7); c.fill();
    c.beginPath(); if (P.mood === "o") c.arc(0, -80, 2.6, 0, 7); else if (P.mood === "h") { c.moveTo(-4, -80); c.lineTo(4, -81); } else c.arc(0, -82, 5, .3, Math.PI - .3); c.stroke();
    c.restore();
  }
  CW.person = person;

  // ---------- judging ----------
  var J = null, jraf = 0;
  var NICE = ["I love the colors!", "So creative!", "This belongs in a museum!", "Look at those lines!", "Wow, wow, wow!", "It makes me smile.", "Can I take it home?", "What an imagination!", "Beautiful work!", "Now THAT is art."];
  var JUDGE = { blue: "Blue ribbon! First place!", red: "Red ribbon! Lovely work.", white: "White ribbon. A good start!" };
  // show a picture being judged; done(ribbon)
  CW.judge = function (pic, ribbon, opts, done) {
    J = { pic: pic, ribbon: ribbon, t: 0, said: [], opts: opts || {}, done: done, shown: false };
    var lines = CW.shuffle(NICE).slice(0, 2);
    J.script = [{ at: .7, who: 1, text: lines[0] }, { at: 2.0, who: 3, text: lines[1] }, { at: 3.3, who: 0, text: (opts && opts.judgeLine) || JUDGE[ribbon] || "Thank you for sharing!", ribbon: true }];
    J.uncle = CW.has("courtnee-admire"); J.end = 4.3;
    if (J.uncle) { J.script.splice(2, 0, { at: 3.2, who: 5, text: CW.pick(UNCLE_SAYS) }); J.script[3].at = 4.5; J.end = 5.5; }
    $("judgeText").textContent = ""; $("judgeBtns").innerHTML = "";
    CW.loadArt(["bg-gallery", "frame-0", "frame-1", "frame-2", "frame-3", "frame-4", "frame-5", "visitor-judge", "visitor-judge-ribbon", "visitor-gasp", "visitor-think", "visitor-clap", "visitor-kid", "award-blue", "award-red", "award-white", "courtnee-admire", "courtnee-clap", "courtnee-point"]);
    CW.show("judge");
    var skip = document.createElement("button"); skip.className = "pill"; skip.textContent = "Skip"; skip.onclick = function () { J.t = 99; }; $("judgeBtns").appendChild(skip);
    cancelAnimationFrame(jraf); var last = 0;
    (function loop(now) {
      if (!J || CW.screen() !== "judge") return;
      jraf = requestAnimationFrame(loop);
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; J.t += dt; drawJudge();
      J.script.forEach(function (s, i) { if (J.t >= s.at && !J.said[i]) { J.said[i] = 1; $("judgeText").textContent = (s.who === 0 ? "Judge: " : s.who === 5 ? "Uncle Courtnee: " : "Visitor: ") + s.text; CW.sfx(s.ribbon ? "star" : "pop"); if (s.ribbon) J.shown = true; } });
      if (J.t > J.end && !J.over) { J.over = true; if (J.ribbon === "blue") CW.sfx("win"); buttons(); }
    })(0);
  };
  function buttons() {
    var el = $("judgeBtns"); el.innerHTML = "";
    var d = J.done, r = J.ribbon;
    (J.opts.buttons || [["Next", null, "pink"]]).forEach(function (b) {
      var x = document.createElement("button"); x.className = b[2] ? "big " + b[2] : "pill"; x.textContent = b[0];
      x.onclick = function () { CW.sfx("tap"); cancelAnimationFrame(jraf); J = null; if (b[1]) b[1](r); else if (d) d(r); };
      el.appendChild(x);
    });
  }
  function drawJudge() {
    var cv = $("judgeCanvas"), d = CW.fit(cv), c = cv.getContext("2d"), W = cv.width, H = cv.height, bg = CW.img("bg-gallery");
    c.fillStyle = "#f3ebe6"; c.fillRect(0, 0, W, H);
    // On a tall screen the words and buttons lie over the bottom of the picture, where the floor is. There the room is drawn
    // shorter, ending above them, and the floorboards carry on underneath, so the people stand on wood that can be seen.
    var portrait = H > W, ui = cv.parentNode.querySelector(".judge-ui"), RH = portrait && ui && cv.clientHeight ? Math.min(H * .3, ui.offsetHeight * H / cv.clientHeight * .82) : 0, BH = H - RH;
    if (bg) { var s = BH / bg.height, w = bg.width * s; for (var bx = (W - w) / 2 % w - w; bx < W; bx += w) { c.drawImage(bg, bx, 0, w, BH); if (RH) c.drawImage(bg, 0, bg.height * .965, bg.width, bg.height * .035, bx, BH - 1, w, RH + 1); } }
    else { c.fillStyle = "#b0703f"; c.fillRect(0, BH * .89, W, H - BH * .89); }
    var bw = Math.min(W * (portrait ? .86 : .46), H * .5 * 4 / 3), bh = bw * 3 / 4, fx = (W - bw) / 2, fy = H * (portrait ? .16 : .13);
    var pop = CW.reduced ? 1 : Math.min(1, J.t * 3);
    c.save(); c.translate(W / 2, fy + bh / 2); c.scale(.85 + .15 * pop, .85 + .15 * pop); c.translate(-W / 2, -fy - bh / 2);
    CW.framed(c, J.pic, J.opts.frame || 0, fx, fy, bw, bh, J.shown ? J.ribbon : null); c.restore();
    // The wooden floor starts 89% of the way down the wall picture and the rope posts stand at about 92%: the people stand on the wood, just in front of the rope.
    var feet = BH * (portrait ? .972 : .955), ph = Math.min(H * .375, W * (portrait ? .44 : .35)), n = 5, xs = portrait ? [.14, .32, .5, .68, .86] : [.08, .19, .5, .81, .92], order = [0, 1, 4, 2, 3];
    for (var i = 0; i < n; i++) {
      if (!portrait && i === 2) continue;
      var who = order[i]; if (who === 2 && J.uncle) who = 5;
      c.fillStyle = "rgba(40,18,6,.38)"; c.beginPath(); c.ellipse(W * xs[i], feet - ph * .008, ph * (who === 4 ? .15 : .19), ph * .032, 0, 0, 7); c.fill();      // contact shadow on the wood
      var talk = J.script.some(function (s2, k) { return s2.who === who && J.said[k] && J.t - s2.at < 1.2; }), bobY = talk && !CW.reduced ? Math.abs(Math.sin(J.t * 9)) * ph * .06 : 0;
      if (who === 5) {   // Uncle Courtnee admires, points at the picture while he talks, and claps for the ribbon. He stands right of it, so he is turned to face it.
        var pose = talk ? "courtnee-point" : J.shown ? "courtnee-clap" : "courtnee-admire", clap = pose === "courtnee-clap" && !CW.reduced ? Math.abs(Math.sin(J.t * 11)) * ph * .025 : 0;
        c.save(); c.translate(W * xs[i], 0); c.scale(-1, 1); person(c, 5, 0, feet, ph * .97, bobY + clap, CW.img(pose) ? pose : null); c.restore();
      } else
      person(c, who, W * xs[i], feet, ph, bobY, who === 0 && J.shown && J.ribbon === "blue" ? "visitor-judge-ribbon" : null);
    }
  }

  // ---------- hanging ----------
  var Hg = null, SLOTS = 24;
  // CW.hang({pic, kind, by, ribbon, ideas, done})
  CW.hang = function (o) {
    Hg = o; Hg.frame = Hg.frame || 0;
    if (CW.gallery.length >= SLOTS) { CW.msg("<h2>The gallery is full!</h2><p>Take a picture down in the gallery to make room.</p>", [["Open the gallery", function () { CW.openGallery(function () { CW.hang(o); }); }, "pink"], ["Never mind", function () { o.done && o.done(null); }]]); return; }
    $("hangTitle").value = o.title || (o.ideas && o.ideas[0]) || "My Masterpiece";
    var el = $("hangIdeas"); el.innerHTML = "";
    Hg.allIdeas = (o.ideas || []).concat(["Untitled", "For Mom and Dad", "My Masterpiece", "Rainbow Day", "Home Run", "Best Day Ever", "For Uncle Courtnee", "Toby the Cat", "Silly Faces", "Sunshine"]).filter(function (t, i, a) { return a.indexOf(t) === i; });
    var spell = document.createElement("button"); spell.id = "hangSpell"; spell.textContent = "\u270e Spell a title"; spell.style.background = "#d9f3f1";
    spell.onclick = function () { CW.sfx("tap"); CW.pickText({ title: "Give it a title", value: $("hangTitle").value, ideas: Hg.allIdeas, max: 24 }, function (v) { $("hangTitle").value = v || "Untitled"; }); };
    el.appendChild(spell);
    (o.ideas || []).concat(["Untitled", "For Mom and Dad"]).slice(0, 5).forEach(function (t) { var b = document.createElement("button"); b.textContent = t; b.onclick = function () { $("hangTitle").value = t; CW.sfx("tap"); }; el.appendChild(b); });
    CW.loadArt(["frame-0", "frame-1", "frame-2", "frame-3", "frame-4", "frame-5"], drawHang);
    CW.show("hang"); drawHang();
  };
  function drawHang() {
    if (!Hg) return;
    var el = $("hangFrames"); el.innerHTML = "";
    FRAMES.forEach(function (f, i) {
      var b = document.createElement("button"), c = document.createElement("canvas"); c.width = 116; c.height = 92; CW.framed(c.getContext("2d"), null, i, 6, 6, 104, 80);
      b.className = "frb" + (Hg.frame === i ? " sel" : ""); b.setAttribute("aria-label", f[0] + " frame"); b.appendChild(c); b.onclick = function () { Hg.frame = i; CW.sfx("tap"); drawHang(); }; el.appendChild(b);
    });
    var c2 = $("hangPrev").getContext("2d"); c2.clearRect(0, 0, 480, 380); CW.framed(c2, Hg.pic, Hg.frame, 20, 20, 440, 330, Hg.ribbon);
  }
  $("hangGo").onclick = function () {
    Hg.title = ($("hangTitle").value || "Untitled").trim().slice(0, 24) || "Untitled"; CW.sfx("pick");
    openGallery(null, Hg);
  };
  $("hangSkip").onclick = function () { var d = Hg.done; Hg = null; CW.sfx("back"); if (d) d(null); };

  // ---------- gallery ----------
  var galBack = null, picking = null;
  function openGallery(back, pick) {
    galBack = back || galBack; picking = pick || null;
    $("galTitle").textContent = picking ? "Tap an empty spot" : "Claire's Gallery";
    $("galHint").textContent = picking ? "" : (CW.gallery.length ? "Tap a picture to see it big" : "Nothing hung yet. Make some art!");
    $("galBack").textContent = picking ? "\u2190 Frame" : "\u2190 Back";
    CW.loadArt(["bg-gallery", "frame-0", "frame-1", "frame-2", "frame-3", "frame-4", "frame-5", "award-blue", "award-red", "award-white"], buildWall);
    CW.show("gallery"); buildWall();
  }
  CW.openGallery = function (back) { galBack = back; openGallery(back, null); };
  var imgCache = {};
  function picOf(e, cb) {
    if (imgCache[e.id]) return cb(imgCache[e.id]);
    var i = new Image(); i.onload = function () { imgCache[e.id] = i; cb(i); }; i.src = e.img;
  }
  function buildWall() {
    if (CW.screen() !== "gallery") return;
    var wall = $("galWall"), sc = $("galScroll"), H = sc.clientHeight, band = H * .5, rows = band >= 300 ? 2 : 1, cols = SLOTS / rows;
    var sh = Math.floor(band / rows * .8), sw = Math.round(sh * 4 / 3), gap = Math.round(sw * .32), top = H * .135;
    wall.style.width = (cols * (sw + gap) + gap) + "px";
    wall.style.backgroundImage = CW.has("bg-gallery") ? "url(" + CW.url("bg-gallery") + ")" : "linear-gradient(#f3ebe6 84%,#b0703f 84%)";
    wall.innerHTML = "";
    var firstEmpty = null;
    for (var s = 0; s < SLOTS; s++) (function (s) {
      var col = Math.floor(s / rows), row = s % rows, e = null;
      CW.gallery.forEach(function (g) { if (g.slot === s) e = g; });
      var b = document.createElement("button"); b.className = "slot" + (e ? "" : " empty" + (picking ? " pickme" : ""));
      b.style.left = (gap + col * (sw + gap)) + "px"; b.style.top = Math.round(top + row * (band / rows) + (band / rows - sh) * .3) + "px"; b.style.width = sw + "px"; b.style.height = sh + "px";
      if (e) {
        var c = document.createElement("canvas"); c.width = sw * 2; c.height = sh * 2; b.appendChild(c);
        picOf(e, function (im) { CW.framed(c.getContext("2d"), im, e.frame, 4, 4, sw * 2 - 12, sh * 2 - 14, e.ribbon); });
        var cap = document.createElement("span"); cap.className = "cap"; cap.textContent = e.title; b.appendChild(cap);
        b.setAttribute("aria-label", e.title); b.onclick = function () { if (!picking) viewPic(e); else CW.toast("That spot is taken. Tap an empty one!"); };
      } else {
        b.textContent = picking ? "Hang here" : ""; b.setAttribute("aria-label", "Empty spot " + (s + 1));
        if (!firstEmpty) firstEmpty = b;
        b.onclick = function () { if (picking) hangAt(s); };
      }
      wall.appendChild(b);
    })(s);
    if (picking && firstEmpty) sc.scrollLeft = Math.max(0, firstEmpty.offsetLeft - sc.clientWidth / 2 + sw / 2);
  }
  function hangAt(slot) {
    var o = picking, e = { id: "p" + Date.now().toString(36) + Math.floor(Math.random() * 1e4), img: o.pic.toDataURL("image/jpeg", .82), title: o.title, by: o.by || "Claire", frame: o.frame, slot: slot, kind: o.kind || "art", ribbon: o.ribbon || null, votes: [] };
    CW.gallery.push(e);
    if (!CW.saveGallery()) { CW.gallery.pop(); CW.msg("<h2>Out of room</h2><p>This device has no space left to save pictures. Take one down first.</p>"); return; }
    CW.sfx("star"); picking = null; Hg = null;
    $("galTitle").textContent = "Hung in the gallery!"; $("galHint").textContent = "\u201c" + e.title + "\u201d is on the wall."; $("galBack").textContent = "Next \u2192";
    galBack = function () { if (o.done) o.done(e); };
    buildWall();
  }
  $("galBack").onclick = function () {
    CW.sfx("back");
    if (picking) { var o = picking; picking = null; Hg = o; CW.show("hang"); drawHang(); return; }
    var b = galBack; galBack = null; if (b) b(); else CW.show("room");
  };
  var viewing = null;
  function viewPic(e) {
    viewing = e; $("galView").hidden = false; CW.sfx("tap");
    var c = $("gvCanvas").getContext("2d"); c.clearRect(0, 0, 640, 500);
    picOf(e, function (im) { CW.framed(c, im, e.frame, 10, 10, 620, 470, e.ribbon); });
    $("gvTitle").textContent = e.title; stars();
  }
  function stars() {
    var e = viewing, v = e.votes || [], avg = v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : 0;
    $("gvBy").textContent = "by " + e.by + (e.kind === "salon" ? " (salon photo)" : "") + (v.length ? " \u00b7 " + avg.toFixed(1) + " stars from " + v.length + (v.length === 1 ? " vote" : " votes") : " \u00b7 tap the stars to vote");
    var el = $("gvStars"); el.innerHTML = "";
    for (var i = 1; i <= 5; i++) (function (i) {
      var b = document.createElement("button"); b.innerHTML = "&#9733;"; b.className = i <= Math.round(avg) ? "on" : ""; b.setAttribute("aria-label", i + " stars");
      b.onclick = function () { e.votes = v.concat([i]).slice(-50); CW.saveGallery(); CW.sfx("star"); stars(); }; el.appendChild(b);
    })(i);
  }
  $("gvClose").onclick = function () { $("galView").hidden = true; viewing = null; };
  $("gvDelete").onclick = function () {
    var e = viewing;
    CW.msg("<h2>Take it down?</h2><p>\u201c" + e.title.replace(/</g, "&lt;") + "\u201d will be gone for good.</p>", [["Take it down", function () { var i = CW.gallery.indexOf(e); if (i >= 0) CW.gallery.splice(i, 1); CW.saveGallery(); delete imgCache[e.id]; $("galView").hidden = true; buildWall(); }, "pink"], ["Keep it"]]);
  };
  $("gvSave").onclick = function () {
    var a = document.createElement("a"); a.download = (viewing.title || "picture").replace(/[^\w\- ]+/g, "") + ".png"; a.href = $("gvCanvas").toDataURL("image/png"); document.body.appendChild(a); a.click(); a.remove();
  };
  window.addEventListener("resize", function () { if (CW.screen() === "gallery") buildWall(); });

  // ---------- the five levels ----------
  var RV = { blue: 3, red: 2, white: 1 };
  CW.startArt = function (opt) {
    CW.loadArt(["frame-0", "frame-1", "frame-2", "frame-3", "frame-4", "frame-5", "award-blue", "award-red", "award-white", "bg-studio", "bg-gallery", "face-gideon", "face-erica", "face-caleb", "face-corbin", "atool-pencil", "atool-marker", "atool-brush", "atool-water", "atool-spray", "atool-fill", "atool-eraser", "atool-stamp"], function () {
      if (opt.free) return freeDraw();
      var L = LEVELS[opt.level];
      if (L.portrait) {
        var html = "<h2>Who will you paint?</h2><div class='row wrap'>";
        ["erica", "gideon", "caleb", "corbin"].forEach(function (f) { html += '<button class="pill" data-f="' + f + '" style="flex-direction:column;border-radius:16px;padding:6px 10px">' + (CW.has("face-" + f) ? '<img src="' + CW.url("face-" + f) + '" alt="" style="height:64px">' : "") + f.charAt(0).toUpperCase() + f.slice(1) + "</button>"; });
        CW.msg(html + "</div>", [["Back", function () { CW.openLevels("art"); }]]);
        var bs = $("msgBox").querySelectorAll("[data-f]");
        for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { CW.closeMsg(); CW.sfx("pick"); run(opt.level, 0, [], this.dataset.f); };
      } else run(opt.level, 0, [], null);
    });
  };
  function run(lv, ti, got, face) {
    var L = LEVELS[lv], t = Object.assign({}, L.tasks[ti]);
    t.tools = L.tools; t.bonus = L.bonus || 0;
    if (face) { t.face = face; t.subject = "Paint a portrait of " + face.charAt(0).toUpperCase() + face.slice(1); t.ideas = [face.charAt(0).toUpperCase() + face.slice(1), "My " + ({ erica: "Mom", gideon: "Dad" }[face] || "Brother")]; }
    var n = L.tasks.length;
    CW.msg((ti ? "" : CW.poses("")) + "<h2>" + L.name + "</h2><p>Picture " + (ti + 1) + " of " + n + "</p><p style='font-size:20px'>" + t.subject + "</p>" + (t.twist ? "<p style='color:#d81b70'>" + TWIST[t.twist] + (t.time ? " " + Math.floor(t.time / 60) + ":" + ("0" + t.time % 60).slice(-2) + " on the clock." : "") + "</p>" : t.hint ? "<p>" + t.hint + "</p>" : ""),
      [["Start drawing", function () {
        openStudio(t, function (pic, st) {
          got.push(RV[st.ribbon] || 1);
          var last = ti + 1 >= n;
          function next() { if (last) finishLevel(lv, got); else run(lv, ti + 1, got, face); }
          CW.judge(pic, st.ribbon, { buttons: [["Hang it up", function () { CW.hang({ pic: pic, ribbon: st.ribbon, ideas: t.ideas, done: next }); }, "pink"], [last ? "Finish" : "Next picture", next]] });
        });
      }, "pink"], ["Back", function () { CW.openLevels("art"); }]]);
  }
  function finishLevel(lv, got) {
    var avg = got.reduce(function (a, b) { return a + b; }, 0) / got.length, stars = clamp(Math.round(avg), 1, 3), L = LEVELS[lv];
    CW.setStars("art", lv, stars); CW.sfx("win");
    var pose = CW.has("claire-frame") ? '<img class="pose" src="' + CW.url("claire-frame") + '" alt="">' : "";
    var extra = L.show ? (avg >= 2.5 ? "<p>The Big Show wins the BLUE RIBBON!</p>" : "<p>A wonderful show! Fill the paper with color for the blue ribbon.</p>") : stars < 3 ? "<p>Tip: use lots of the paper and plenty of colors.</p>" : "<p>The judges loved it!</p>";
    var btns = [];
    if (lv < 4) btns.push(["Next level", function () { CW.startArt({ level: lv + 1 }); }, "pink"]);
    btns.push(["See the gallery", function () { CW.openGallery(function () { CW.openLevels("art"); }); }, lv < 4 ? "" : "pink"]); btns.push(["Back", function () { CW.openLevels("art"); }]);
    CW.msg(CW.poses(pose) + "<h2>" + L.name + " done!</h2><div class='bigstars'>" + CW.starsHTML(stars) + "</div>" + extra, btns);
  }
  function freeDraw() {
    openStudio({ subject: "Free draw", hint: "Anything you like!" }, function (pic, st) {
      CW.judge(pic, st.ribbon, { buttons: [["Hang it up", function () { CW.hang({ pic: pic, ribbon: st.ribbon, ideas: ["Free Draw"], done: function () { CW.openLevels("art"); } }); }, "pink"], ["Draw another", freeDraw], ["Back", function () { CW.openLevels("art"); }]] });
    });
  }

  // ---------- draw with friends: 2 to 4 players on one device, then everybody votes ----------
  var P = null;
  CW.startParty = function () {
    P = { n: 2, names: ["Claire", "Caleb", "Corbin", "Erica"], subject: CW.pick(PARTY_SUBJECTS), time: 120, pics: [], votes: [] };
    CW.show("party"); setup();
  };
  $("partyBack").onclick = function () { CW.sfx("back"); CW.openLevels("art"); };
  function body(html) { var b = $("partyBody"); b.innerHTML = html; return b; }
  function setup() {
    $("partyTitle").textContent = "Draw with friends";
    var h = "<p><b>How many artists?</b></p><div class='row'>";
    [2, 3, 4].forEach(function (n) { h += '<button class="pill' + (P.n === n ? " sel" : "") + '" data-n="' + n + '">' + n + "</button>"; });
    h += "</div><div class='names'>";
    for (var i = 0; i < P.n; i++) h += '<div class="nrow"><input maxlength="12" data-i="' + i + '" value="' + P.names[i].replace(/"/g, "") + '" aria-label="Player ' + (i + 1) + ' name"><button class="pill sm" data-pk="' + i + '" aria-label="Choose a name for player ' + (i + 1) + '">Pick</button></div>';
    h += "</div><p><b>Everybody draws:</b> <span id='pSub' style='color:#d81b70;font-size:19px'>" + P.subject + "</span></p><div class='row wrap'><button class='pill' id='pNew'>Another idea</button>" +
      "<button class='pill" + (P.time ? " sel" : "") + "' id='pTime'>" + (P.time ? "2 minutes each" : "No time limit") + "</button></div><button class='big pink' id='pGo'>Start!</button>";
    var b = body(h);
    function keep() { var ins = b.querySelectorAll("input"); for (var k = 0; k < ins.length; k++) P.names[+ins[k].dataset.i] = ins[k].value.trim() || "Player " + (k + 1); }
    var ns = b.querySelectorAll("[data-n]"); for (var j = 0; j < ns.length; j++) ns[j].onclick = function () { keep(); P.n = +this.dataset.n; CW.sfx("tap"); setup(); };
    $("pNew").onclick = function () { keep(); var s; do { s = CW.pick(PARTY_SUBJECTS); } while (s === P.subject); P.subject = s; CW.sfx("tap"); setup(); };
    $("pTime").onclick = function () { keep(); P.time = P.time ? 0 : 120; CW.sfx("tap"); setup(); };
    var pk = b.querySelectorAll("[data-pk]"); for (j = 0; j < pk.length; j++) pk[j].onclick = function () {   // names without typing
      keep(); var who = +this.dataset.pk; CW.sfx("tap");
      CW.pickText({ title: "Artist " + (who + 1), value: P.names[who], ideas: ["Claire", "Caleb", "Corbin", "Mom", "Dad", "Uncle Courtnee", "Grandma", "Grandpa", "Friend"], max: 12 }, function (v) { P.names[who] = v || "Player " + (who + 1); setup(); });
    };
    $("pGo").onclick = function () { keep(); P.pics = []; P.votes = []; CW.sfx("pick"); pass(0); };
  }
  function pass(i) {
    CW.show("party"); $("partyTitle").textContent = "Artist " + (i + 1) + " of " + P.n;
    body("<p style='font-size:22px'>Pass the screen to <b style='color:#d81b70'>" + esc(P.names[i]) + "</b></p><p>Draw: <b>" + P.subject + "</b></p><p>" + (P.time ? "You get 2 minutes." : "Take your time.") + " No peeking, everybody else!</p><button class='big pink' id='pReady'>I'm ready</button>");
    $("pReady").onclick = function () {
      CW.sfx("pick");
      openStudio({ subject: P.subject, by: P.names[i], time: P.time || 0, twist: P.time ? "time" : null, seat: i + 1 }, function (pic) { P.pics[i] = pic; if (i + 1 < P.n) pass(i + 1); else vote(0); });
    };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function vote(v) {
    CW.show("party"); $("partyTitle").textContent = "Voting time";
    body("<p style='font-size:22px'>Pass the screen to <b style='color:#d81b70'>" + esc(P.names[v]) + "</b></p><p>Give stars to the other pictures. You can't vote for your own!</p><button class='big pink' id='pReady'>I'm ready</button>");
    $("pReady").onclick = function () {
      CW.sfx("pick");
      var others = CW.shuffle(P.pics.map(function (_, i) { return i; }).filter(function (i) { return i !== v; })), mine = {};
      var b = body("<p><b>" + esc(P.names[v]) + "</b>, how many stars for each picture?</p><div class='votegrid' id='vg'></div><button class='big pink' id='pDone'>Done voting</button>");
      others.forEach(function (i) {
        var card = document.createElement("div"); card.className = "votecard"; var c = document.createElement("canvas"); c.width = 320; c.height = 240; c.getContext("2d").drawImage(P.pics[i], 0, 0, 320, 240); card.appendChild(c);
        var row = document.createElement("div"); row.className = "vstars";
        for (var s = 1; s <= 5; s++) (function (s) { var x = document.createElement("button"); x.innerHTML = "&#9733;"; x.setAttribute("aria-label", s + " stars");
          x.onclick = function () { mine[i] = s; CW.sfx("tap"); var all = row.children; for (var k = 0; k < 5; k++) all[k].className = k < s ? "on" : ""; }; row.appendChild(x); })(s);
        card.appendChild(row); $("vg").appendChild(card);
      });
      $("pDone").onclick = function () {
        if (others.some(function (i) { return !mine[i]; })) { CW.toast("Give every picture some stars first!"); return; }
        P.votes[v] = mine; CW.sfx("pick"); if (v + 1 < P.n) vote(v + 1); else results();
      };
    };
  }
  function results() {
    CW.show("party"); $("partyTitle").textContent = "And the winner is...";
    var tot = P.pics.map(function (_, i) { var t = 0; P.votes.forEach(function (m) { if (m && m[i]) t += m[i]; }); return t; }), best = Math.max.apply(null, tot);
    var order = tot.map(function (_, i) { return i; }).sort(function (a, b) { return tot[b] - tot[a]; });
    var winners = order.filter(function (i) { return tot[i] === best; }).map(function (i) { return esc(P.names[i]); });
    CW.sfx("win");
    var b = body("<p style='font-size:22px;color:#d81b70'><b>" + winners.join(" and ") + (winners.length > 1 ? " tie for the blue ribbon!" : " wins the blue ribbon!") + "</b></p><div class='votegrid' id='vg'></div><div class='row wrap'><button class='big pink' id='pAgain'>Play again</button><button class='pill' id='pOut'>Back</button></div>");
    order.forEach(function (i, rank) {
      var rib = tot[i] === best ? "blue" : rank === 1 ? "red" : rank === 2 ? "white" : null;
      var card = document.createElement("div"); card.className = "votecard"; var c = document.createElement("canvas"); c.width = 320; c.height = 250; CW.framed(c.getContext("2d"), P.pics[i], rib === "blue" ? 0 : 3, 4, 4, 308, 236, rib); card.appendChild(c);
      var cap = document.createElement("b"); cap.textContent = P.names[i] + ": " + tot[i] + " stars"; card.appendChild(cap);
      var hb = document.createElement("button"); hb.className = "pill sm"; hb.textContent = "Hang it up";
      hb.onclick = function () { CW.hang({ pic: P.pics[i], by: P.names[i], ribbon: rib, ideas: [P.subject.slice(0, 24)], done: function () { results(); } }); }; card.appendChild(hb);
      $("vg").appendChild(card);
    });
    $("pAgain").onclick = function () { var names = P.names, n = P.n; CW.startParty(); P.names = names; P.n = n; setup(); };
    $("pOut").onclick = function () { CW.openLevels("art"); };
  }
})();

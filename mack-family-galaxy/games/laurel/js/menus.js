// Laurel's Mack Attack Taxi: the screens (title, days, story, garage, results, pause), moving around them with any control, and start-up
(function () {
  "use strict";
  var LT = window.LT, G = LT.G, J = LT.J, In = LT.In, Sfx = LT.Sfx, $ = LT.$;
  var M = LT.Menus = {}, cur = "loading", under = null, focusEl = null, frameEl, lastCfg = null, q = {};
  location.search.slice(1).split("&").forEach(function (p) { var a = p.split("="); if (a[0]) q[a[0]] = a[1] === undefined ? "1" : decodeURIComponent(a[1]); });
  var sv = function () { return LT.save; };
  function bgOf(el, name) { var u = LT.img(name); if (u) el.style.backgroundImage = "url(" + u + ")"; }
  function coinsHtml() { return LT.pic("it-coin", "", "coin") + "<span>" + sv().coins + "</span>"; }
  function stars(n, of) { var s = ""; for (var i = 0; i < (of || 3); i++) s += i < n ? "\u2605" : "<i>\u2605</i>"; return s; }

  // ------------------------------------------------------------------ showing screens, and moving the highlight
  function show(id, keepUnder) {
    var all = document.querySelectorAll(".scr"); for (var i = 0; i < all.length; i++) all[i].classList.remove("on");
    cur = id; if (id) $(id).classList.add("on");
    var driving = G.running && !id;
    $("hud").classList.toggle("show", G.running); $("touch").classList.toggle("show", driving); $("pausebtn").classList.toggle("show", driving);
    $("touch").classList.toggle("gad", !!sv().own.snack);
    setFocus(null); if (id) { var f = $(id).querySelector("[data-first]") || cands()[0]; setFocus(f || null); }
    hint();
  }
  function hint() {
    var h = $("padhint"); if (!cur || cur === "loading") { h.className = ""; return; }
    h.className = "on"; h.innerHTML = '<span class="gl gA">A</span> Pick &nbsp; <span class="gl gB">B</span> Back' + (cur === "garage" ? ' &nbsp; <span class="gl">LB</span> <span class="gl">RB</span> Tabs' : "");
  }
  function cands() {
    if (!cur) return []; var list = $(cur).querySelectorAll("button, a.back, .tile, .gi"), out = [];
    for (var i = 0; i < list.length; i++) { var e = list[i]; if (e.disabled || e.offsetParent === null) continue; out.push(e); }
    return out;
  }
  function setFocus(e) {
    if (focusEl) focusEl.classList.remove("gpf"); focusEl = e;
    if (e) { if (In.last !== "touch") e.classList.add("gpf"); if (e._focus) e._focus(); }
  }
  function centre(e) { var r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return document.documentElement.classList.contains("turn") ? [y, -x] : [x, y]; }
  function move(dx, dy) {
    var list = cands(); if (!list.length) return;
    if (!focusEl || list.indexOf(focusEl) < 0) { setFocus(list[0]); return; }
    var c = centre(focusEl), best = null, bs = 1e9;
    for (var i = 0; i < list.length; i++) {
      if (list[i] === focusEl) continue; var p = centre(list[i]), ax = (p[0] - c[0]) * dx + (p[1] - c[1]) * dy, off = Math.abs((p[0] - c[0]) * dy) + Math.abs((p[1] - c[1]) * dx);
      if (ax < 4) continue; var s = ax + off * 2.2; if (s < bs) { bs = s; best = list[i]; }
    }
    if (best) { setFocus(best); Sfx.play("move"); }
  }
  function nav(m) {
    if (!cur || cur === "loading") return;
    if (cur === "code" && !Sm.on()) m = codeKeys();
    if (m.left) move(-1, 0); if (m.right) move(1, 0); if (m.up) move(0, -1); if (m.down) move(0, 1);
    if (m.ok && focusEl) { focusEl.classList.add("gpf"); focusEl.click(); }
    else if (m.back) { var b = $(cur).querySelector("[data-back]"); if (b) b.click(); }
    if (cur === "garage") { if (m.tabL) tab((gtab + TABS.length - 1) % TABS.length); if (m.tabR) tab((gtab + 1) % TABS.length); }
  }
  function click(e, fn) { e.addEventListener("click", function (ev) { Sfx.unlock(); Sfx.play("ok"); fn(ev); }); }

  // ------------------------------------------------------------------ title
  M.title = function () {
    if (G.running) { G.stop(); }
    Sfx.music("menu"); labels(); show("title"); setFocus($("mainmenu").querySelector("[data-act=story]"));
    // the first time the game opens with Smash Mode unlocked (from the library, or from another game)
    if (Sm.on() && !sv().seen.smash) smashBanner();
  };
  function labels() {
    ["bsound", "psound"].forEach(function (id) { $(id).textContent = "Sound: " + (sv().sound ? "On" : "Off"); });
    ["bmusic", "pmusic"].forEach(function (id) { $(id).textContent = "Music: " + (sv().music ? "On" : "Off"); });
    var bc = $("bcode"); if (bc) { bc.textContent = Sm.on() ? "Smash Mode" : "Secret Code"; bc.classList.toggle("smashbtn", Sm.on()); }
    var hm = $("helpsmash"); if (hm) hm.style.display = Sm.on() ? "" : "none";
  }
  function toggle(what) { var s = sv(); if (what === "sound") { s.sound = s.sound ? 0 : 1; Sfx.setSound(!!s.sound); } else { s.music = s.music ? 0 : 1; Sfx.setMusic(!!s.music); } LT.store(); labels(); }
  var ACT = {
    phone: function () { if (window.MackPad) MackPad.open(); },
    code: function () { M.code(); }, smashgar: function () { gtab = TABS.length - 1; gsel = { name: "Smash Truck" }; M.garage("title"); },
    title: function () { M.title(); }, story: function () { M.days(); }, chals: function () { M.chals(); }, garage: function () { M.garage("title"); },
    endless: function () { setup("endless"); }, free: function () { setup("free"); }, versus: function () { setup("versus"); },
    help: function () { helpFrom = "title"; show("help"); }, help2: function () { helpFrom = "pause"; show("help"); },
    helpback: function () { if (helpFrom === "pause") show("pause"); else M.title(); },
    sound: function () { toggle("sound"); }, music: function () { toggle("music"); }, psound: function () { toggle("sound"); }, pmusic: function () { toggle("music"); },
    resume: function () { resume(); }, restart: function () { G.paused = false; begin(lastCfg); }, quit: function () { J.cashOut(); G.paused = false; leave(); },
    map: function () { drawMap(); show("mapview"); }, mapback: function () { show("pause"); }
  }, helpFrom = "title";
  function leave() { var c = lastCfg; G.stop(); show(null); if (c && c.mode === "story") M.days(); else if (c && c.mode === "chal") M.chals(); else M.title(); }

  // ------------------------------------------------------------------ the secret code (Smash Mode)
  // A letter picker that works with a mouse, a finger, a controller or a phone pad; a keyboard can simply type.
  var Sm = LT.Smash, codeText = "";
  M.code = function () {
    var on = Sm.on(), k = $("codekeys");
    $("code").classList.toggle("open", on);
    $("codetitle").textContent = on ? "Smash Mode" : "Secret Code";
    if (on) { $("codemsg").innerHTML = "<b>Smash Mode is unlocked!</b><br>The <b>Smash Truck</b> and the <b>Smash Saucer</b> are waiting in Uncle Courtnee's Garage, on the Rides tab. Drive them in Free Drive, Endless Day and Two Players."; show("code"); setFocus($("codegar")); return; }
    codeText = ""; $("codemsg").textContent = "Know a secret code? Spell it out.";
    if (!k.firstChild) {
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").concat(["Space", "Erase"]).forEach(function (ch) {
        var b = document.createElement("button"); b.className = "ck" + (ch.length > 1 ? " wide" : ""); b.textContent = ch;
        click(b, function () { b.blur(); codeType(ch === "Space" ? " " : ch === "Erase" ? "<" : ch); }); k.appendChild(b);
      });
    }
    codeDraw(); show("code"); setFocus(k.firstChild);
  };
  function codeDraw() { $("codebox").textContent = codeText.replace(/ /g, "\u00a0") + "_"; }
  function codeType(ch) {
    if (ch === "<") codeText = codeText.slice(0, -1); else if (codeText.length < 18 && !(ch === " " && (!codeText || codeText.slice(-1) === " "))) codeText += ch;
    $("codemsg").textContent = "Know a secret code? Spell it out."; codeDraw();
  }
  function codeTry() {
    if (Sm.on()) return;
    if (Sm.check(codeText)) { Sm.unlock(); Sfx.play("win"); smashBanner(); }
    else { Sfx.play("nope"); $("codemsg").textContent = codeText ? "Hmm, that is not it. Try again!" : "Pick some letters first."; }
  }
  // on this screen the letter keys type, so only the arrows, Enter, Esc and a controller move the highlight
  function codeKeys() {
    for (var i = 0; i < 26; i++) if (In.keyHit("Key" + String.fromCharCode(65 + i))) codeType(String.fromCharCode(65 + i));
    if (In.keyHit("Space")) codeType(" "); if (In.keyHit("Backspace")) codeType("<");
    var ent = In.keyHit("Enter") || In.keyHit("NumpadEnter");
    if (ent && !In.padHit("a")) { var f = focusEl; if (!f || f.classList.contains("ck")) { codeTry(); ent = false; } }
    return { up: In.keyHit("ArrowUp") || In.padHit("up"), down: In.keyHit("ArrowDown") || In.padHit("down"), left: In.keyHit("ArrowLeft") || In.padHit("left"), right: In.keyHit("ArrowRight") || In.padHit("right"),
      ok: ent || In.padHit("a"), back: In.keyHit("Escape") || In.padHit("b") };
  }
  function smashBanner() {
    var s = sv(), tries = 0; s.seen.smash = 1; LT.store(); labels();
    (function pics() {        // the little photos need the kit's paint sheet, which can still be on its way right after start-up
      var ok = Sm.makePics(G.renderer);
      $("smashpics").innerHTML = Sm.VEH.map(function (v) { var u = Sm.pic(v.id); return '<div class="sp">' + (u ? '<img src="' + u + '" alt="' + v.name + '" draggable="false">' : '<span class="nopic">' + v.name.charAt(6) + "</span>") + "<b>" + v.name + "</b></div>"; }).join("");
      if (!ok && tries++ < 40 && !G.running) setTimeout(pics, 250);
    })();
    Sfx.play("star"); show("smashban"); setFocus($("smashgo"));
  }

  // ------------------------------------------------------------------ small set-up screen (endless, free drive, two players)
  function setup(mode) {
    var t = { endless: ["Endless Day", "The errands never stop! Every on-time ride adds seconds to the clock. How many rides can you do?"], free: ["Free Drive", "No clock. Drive anywhere, find Uncle Courtnee hiding in 12 silly disguises (pause to see who is left) and the golden wheel coins, and stop at the garage to shop."],
      versus: ["Two Players", "Split screen! Two taxis, one town. Most rides in two and a half minutes wins. Player 1: W A S D. Player 2: arrow keys. Or one controller each."] }[mode];
    $("setuptitle").textContent = t[0]; $("setuptext").textContent = t[1];
    var b = $("setupbtns"); b.innerHTML = "";
    function add(label, world, ok) { var e = document.createElement("button"); e.className = "btn " + (world === "ohio" ? "go" : ""); e.textContent = label; e.disabled = !ok; click(e, function () { begin({ mode: mode, world: world, sky: world === "space" ? "space" : LT.pick(["morning", "sunset", "morning"]), traffic: mode === "free" ? 0.6 : 0.8, two: mode === "versus", day: 8 }); }); b.appendChild(e); }
    add("Cedarville and the countryside", "ohio", true); add(sv().space ? "Outer Space" : "Outer Space (finish Day 15)", "space", !!sv().space);
    show("setup"); setFocus(b.firstChild);
  }

  // ------------------------------------------------------------------ story days
  function dayOpen(n) { return n === 1 || !!sv().stars[n - 1] || q.unlock; }
  M.days = function () {
    if (G.running) G.stop();
    var g = $("daygrid"), first = null; g.innerHTML = ""; $("daycoins").innerHTML = coinsHtml(); Sfx.music("menu");
    LT.DAYS.forEach(function (D) {
      var open = dayOpen(D.n), e = document.createElement("button"), nn = ("0" + D.n).slice(-2); e.className = "tile" + (open ? "" : " lock");
      bgOf(e, "day-" + nn);
      e.innerHTML = '<div class="num">Day ' + D.n + '</div><div class="lab"><span>' + (open ? D.name : "Locked") + '</span><span class="st">' + (open ? stars(sv().stars[D.n] || 0) : "") + "</span></div>";
      e._focus = function () { $("dayinfo").innerHTML = "<b>Day " + D.n + ": " + D.name + "</b>" + (open ? D.text : "Finish Day " + (D.n - 1) + " to open this day."); };
      click(e, function () { if (open) startDay(D.n, 0); else { e._focus(); Sfx.play("nope"); } });
      g.appendChild(e); if (open) first = e;
    });
    show("days"); setFocus(first);
  };
  function startDay(n, easy) {
    var D = LT.DAYS[n - 1], s = sv(), list = [], nn = ("0" + n).slice(-2);
    if (n === 1 && !s.seen.intro) { s.seen.intro = 1; list.push(LT.STORY.intro); }
    if (!s.seen["part" + D.part]) { s.seen["part" + D.part] = 1; var P = LT.PARTS[D.part]; list.push({ pic: P.pic, title: P.name, text: P.text }); }
    if (D.pre && !easy) list.push({ pic: D.pre.pic, title: D.name, text: D.pre.text });
    var need = D.need ? "Get everybody to the table" : "Finish " + Math.ceil(D.jobs.length * 0.6) + " of " + D.jobs.length + " rides";
    list.push({ pic: "day-" + nn, title: "Day " + n + ": " + D.name, text: D.text + " Goal: " + need + " before the clock runs out." + (easy ? " (A little extra time this try.)" : ""), go: "Drive!" });
    LT.store();
    story(list, function () { begin({ mode: "story", world: D.world, sky: D.sky, day: n, dayDef: D, traffic: D.traffic, farm: D.farm, closed: D.parade ? ["c10>C", "C>c12"] : [], easy: easy }); }, function () { M.days(); });
  }
  var sq = null;
  function story(list, done, back) { sq = { list: list, i: 0, done: done, back: back }; storyShow(); }
  function storyShow() {
    var s = sq.list[sq.i]; $("storypic").style.backgroundImage = "none"; bgOf($("storypic"), s.pic); bgOf($("story"), s.pic);
    $("storytitle").textContent = s.title; $("storytext").textContent = s.text; $("storynext").innerHTML = s.go || "Next &#9654;";
    $("storyback").style.display = sq.back ? "" : "none";
    show("story"); setFocus($("storynext"));
  }

  // ------------------------------------------------------------------ errand challenges
  var CICON = { gates: "hud-ring", jumps: "gad-wings", bowl: "it-stopwatch", deliver: "it-pizza", park: "pin-wrench", fragile: "it-eggs", near: "gad-horn", drift: "gad-tire", coins: "it-coin", notes: "it-note" };
  M.chals = function () {
    if (G.running) G.stop();
    var g = $("chalgrid"); g.innerHTML = ""; $("chalcoins").innerHTML = coinsHtml(); Sfx.music("menu");
    LT.CHALS.forEach(function (c, i) {
      var open = c.world !== "space" || sv().space || q.unlock, e = document.createElement("button"); e.className = "tile" + (open ? "" : " lock");
      e.style.background = ["#7a3ad0", "#d0406a", "#2a8ad0", "#2a9a5a", "#d08a1a", "#4a5ad0"][i % 6];
      var ic = c.item && LT.ITEMS[c.item] ? LT.ITEMS[c.item].icon : CICON[c.kind];
      e.innerHTML = LT.pic(ic, "ico", c.kind) + '<div class="num">' + (i + 1) + '</div><div class="lab"><span>' + c.name + '</span><span class="st">' + stars(sv().chal[i] || 0) + "</span></div>";
      e._focus = function () { $("chalinfo").innerHTML = "<b>" + c.name + "</b>" + (open ? c.text + " You have " + c.time + " seconds." : "Finish Day 15 to open the space challenges."); };
      click(e, function () { if (open) begin(chalCfg(i)); else { e._focus(); Sfx.play("nope"); } });
      g.appendChild(e);
    });
    show("chals");
  };
  function chalCfg(i) { var c = LT.CHALS[i]; return { mode: "chal", chal: c, ci: i, world: c.world || "ohio", sky: c.sky || (c.world === "space" ? "space" : "morning"), at: c.at || (c.gates ? [c.gates[0][0], c.gates[0][1], Math.atan2(c.gates[1][0] - c.gates[0][0], c.gates[1][1] - c.gates[0][1]) * 180 / Math.PI] : null), startAt: c.from, traffic: c.traffic === undefined ? 0.5 : c.traffic, noPicks: c.kind === "coins", day: 8 }; }

  // ------------------------------------------------------------------ driving
  function begin(cfg) { lastCfg = cfg; show(null); G.start(cfg); show(null); }
  function pause() { if (!G.running || J.state === "done" || J.state === "off") return; G.paused = true; Sfx.engine(0, false); var c = G.cfg; $("pauseinfo").innerHTML = c.mode === "story" ? "<b>Day " + c.day + ": " + c.dayDef.name + "</b>" : c.mode === "chal" ? "<b>" + c.chal.name + "</b><br>" + c.chal.text : J.huntList(); labels(); show("pause"); }
  function resume() { G.paused = false; show(null); }
  function drawMap() {
    var W = G.world, c = $("mapcanvas"), src = W.mapCanvas, g = c.getContext("2d"); c.width = src.width; c.height = src.height; g.drawImage(src, 0, 0);
    var k = Math.max(1, src.width / 900), act = {};
    J.jobs.forEach(function (j) { if (j.state === "waiting") act[j.from] = 1; else if (j.state === "riding") act[j.to] = 1; });
    g.textAlign = "center"; g.lineWidth = 4 * k; g.strokeStyle = "rgba(0,0,0,.8)"; g.lineJoin = "round";
    function label(t, x, y, px, col) { g.font = "bold " + Math.round(px * k) + "px sans-serif"; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
    (W.def.towns || []).forEach(function (t) { label(t.name, W.mapX(t.x), W.mapZ(t.z - t.r * 0.75), 20, "#b8ffcc"); });
    for (var id in W.places) { var p = W.places[id], x = W.mapX(p.x), y = W.mapZ(p.z); g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(x, y, 4 * k, 0, 7); g.fill(); if (act[id] || id === "home" || id === "garage" || id === "moonhome" || id === "moongarage") label(p.name, x, y - 14 * k, 17, "#fff"); }
    J.jobs.forEach(function (j) { var pl = W.places[j.state === "waiting" ? j.from : j.state === "riding" ? j.to : ""]; if (!pl) return; g.fillStyle = j.state === "riding" ? "#3ee04a" : "#ffd23a"; g.beginPath(); g.arc(W.mapX(pl.x), W.mapZ(pl.z), 9 * k, 0, 7); g.fill(); g.stroke(); });
    G.players.forEach(function (P, i) { g.fillStyle = i ? "#3aa0f0" : "#ff5f8a"; g.beginPath(); g.arc(W.mapX(P.x), W.mapZ(P.z), 9 * k, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.stroke(); });
  }

  // ------------------------------------------------------------------ results
  M.result = function (r) {
    var c = r.cfg, t = $("restitle"), L = [], b = $("resbtns"), s = $("resstars"); b.innerHTML = ""; s.innerHTML = "";
    function btn(label, cls, fn) { var e = document.createElement("button"); e.className = "btn " + cls; e.innerHTML = label; click(e, fn); b.appendChild(e); return e; }
    function starRow(n) { for (var i = 0; i < 3; i++) s.innerHTML += LT.pic(i < n ? "hud-star" : "hud-star-empty", "", "star"); }
    $("resface").innerHTML = LT.pic(r.win ? "mood-laurel-happy" : "mood-laurel-worried", "", "Laurel");
    if (c.mode === "story") {
      t.textContent = r.win ? "Day " + r.day + " done!" : "So close!"; starRow(r.stars);
      L.push("Rides finished: <b>" + r.delivered + " of " + r.total + "</b> (needed " + r.need + ")"); L.push("On time: <b>" + r.onTime + "</b> &nbsp; Bumps: <b>" + r.bumps + "</b>" + (r.combo > 1 ? " &nbsp; Best Mom Combo: <b>x" + r.combo + "</b>" : ""));
      L.push("You earned <b>$" + r.tips + "</b>");
      if (r.win) btn(r.day < 20 ? "Next &#9654;" : "The End &#9654;", "go", function () { afterDay(r); }); else L.push("Try again with a little more time on the clock.");
      btn(r.win ? "Play Again" : "Try Again", r.win ? "alt" : "go", function () { startDay(r.day, r.win ? 0 : (c.easy || 0) + 1); });
      btn("Garage", "alt", function () { G.stop(); M.garage("days"); }); btn("Days", "alt", function () { M.days(); });
    } else if (c.mode === "chal") {
      t.textContent = r.win ? "Challenge done!" : r.why === "broken" ? "Oh no, it broke!" : "Out of time!"; starRow(r.stars); L.push("<b>" + c.chal.name + "</b>"); L.push("You earned <b>$" + r.tips + "</b>");
      if (r.win && LT.CHALS[r.chal + 1]) btn("Next &#9654;", "go", function () { var n = chalCfg(r.chal + 1); if (n.world === "space" && !sv().space) M.chals(); else begin(n); });
      btn(r.win ? "Play Again" : "Try Again", r.win ? "alt" : "go", function () { begin(chalCfg(r.chal)); }); btn("Challenges", "alt", function () { M.chals(); });
    } else if (c.mode === "endless") {
      t.textContent = "What a day!"; L.push("Rides: <b>" + r.delivered + "</b> &nbsp; On time: <b>" + r.onTime + "</b>"); L.push(r.newBest ? "<b>New best!</b>" : "Best so far: <b>" + r.best + "</b>"); L.push("You earned <b>$" + r.tips + "</b>");
      if (r.smash) L.splice(1, 1, r.newBest ? "<b>New Smash ride best!</b>" : "Smash ride best so far: <b>" + r.best + "</b>", '<span class="ssn">Smash rides keep their own best score.</span>');
      btn("Play Again", "go", function () { begin(c); }); btn("Garage", "alt", function () { G.stop(); M.garage("title"); }); btn("Menu", "alt", function () { M.title(); });
    } else {
      var w = r.p[0] === r.p[1] ? (r.pt[0] === r.pt[1] ? 0 : r.pt[0] > r.pt[1] ? 1 : 2) : r.p[0] > r.p[1] ? 1 : 2;
      t.textContent = w ? "Player " + w + " wins!" : "It's a tie!"; L.push("Player 1: <b>" + r.p[0] + " rides</b>, $" + r.pt[0]); L.push("Player 2: <b>" + r.p[1] + " rides</b>, $" + r.pt[1]);
      btn("Play Again", "go", function () { begin(c); }); btn("Menu", "alt", function () { M.title(); });
    }
    $("reslines").innerHTML = L.join("<br>");
    show("result"); setFocus(b.firstChild);
  };
  function afterDay(r) {
    var n = r.day, s = sv(), next = function () { if (n < 20) startDay(n + 1, 0); else M.title(); };
    G.stop();
    if (n === 1 && !s.seen.garage) { s.seen.garage = 1; LT.store(); story([LT.STORY.garage], function () { M.garage("days"); }); }
    else if (n === 15 && !s.seen.rockets) { s.seen.rockets = 1; LT.store(); story([LT.STORY.rockets], next); }
    else if (n === 20) story([LT.STORY.dinner, LT.STORY.ending], function () { M.title(); });
    else next();
  }

  // ------------------------------------------------------------------ Uncle Courtnee's garage
  var TABS = ["Upgrades", "Gadgets", "Paint", "Wheels", "Roof", "Stickers", "Horns", "Rides"], gtab = 0, gfrom = "title", gsel = null;
  var SAYS = ["Welcome to my garage! What are we bolting on today?", "I can make that van do ANYTHING. Almost anything.", "Careful, that one is still a little bit on fire.", "Tips in, upgrades out. That's the deal.", "Have you tried the giant duck? Everybody loves the duck."];
  M.garage = function (from) {
    gfrom = from; var s = sv(); s.visits++; LT.store();
    if (from === "drive") { J.cashOut(); G.paused = true; Sfx.engine(0, false); }
    $("garpose").innerHTML = LT.pic(LT.pick(["court-welcome", "court-wrench", "court-thumbs", "court-bolts", "court-creeper", "court-rocket"]), "", "Uncle Courtnee");
    $("garsay").textContent = s.visits === 1 ? SAYS[0] : LT.pick(SAYS);
    bgOf($("garage"), "bg-garage"); Sfx.music("menu");
    show("garage"); tab(gtab);
  };
  function items() {
    var s = sv(), S = LT.SHOP, P = S.price, out = [];
    if (gtab === 0) S.upgrades.forEach(function (u) { var lv = s.up[u.id]; out.push({ name: u.name, icon: u.icon, text: u.text + " Level " + lv + " of 3.", cost: lv < 3 ? u.cost[lv] : null, done: lv >= 3, tag: lv >= 3 ? "MAX" : null, lvl: lv, buy: function () { s.up[u.id]++; } }); });
    else if (gtab === 1) S.gadgets.forEach(function (g) { var own = g.story ? !!s.space : !!s.own[g.id]; out.push({ name: g.name, icon: g.icon, text: g.text, cost: own || g.story ? null : g.cost, done: own || !!g.story, tag: own ? "Yours" : g.story ? "Day 15" : null, buy: function () { s.own[g.id] = 1; } }); });
    else if (gtab === 2) S.paints.forEach(function (p, i) { out.push(pick("paint-" + i, p[0], null, p[1], "A fresh coat of " + p[0] + ".", P.paint, s.paint === i, function () { s.paint = i; })); });
    else if (gtab === 3) S.wheels.forEach(function (p, i) { out.push(pick("wheel-" + i, p[0], null, p[1], p[0] + " wheels.", P.wheel, s.wheel === i, function () { s.wheel = i; })); });
    else if (gtab === 4) S.roofs.forEach(function (p) { out.push(pick("roof-" + p[0], p[1], "roof-" + p[0], null, "Goes on top of the van. Just for fun.", P.roof, s.roof === p[0], function () { s.roof = p[0]; })); });
    else if (gtab === 5) S.stickers.forEach(function (n, i) { out.push(pick("sticker-" + i, n, i ? "sticker-" + i : null, i ? null : "#59606a", i ? "A sticker for the back and sides." : "No sticker.", P.sticker, s.sticker === i, function () { s.sticker = i; })); });
    else if (gtab === 6) S.horns.forEach(function (n, i) { var it = pick("horn-" + i, n, "gad-horn", null, "Honk! Pick it to hear it.", P.horn, s.horn === i, function () { s.horn = i; }); it.hear = i; out.push(it); });
    else Sm.vehicles().forEach(function (v) {
      var it = pick("veh-" + v.id, v.name, v.pic, null, v.text, v.cost, s.veh === v.id, function () { s.veh = v.id; }); if (v.win && !s.own["veh-" + v.id]) { it.cost = null; it.done = true; it.tag = "Day 20"; }
      if (v.smash) {     // the two Smash rides: free once the code is in, with their own picture, numbers and a SMASH tag
        it.cost = null; it.own = true; it.tag = it.on ? "On" : "Yours"; it.smash = true; var u = Sm.pic(v.id); it.html = u ? '<img src="' + u + '" alt="' + v.name + '" draggable="false">' : '<span class="nopic">' + v.name.charAt(6) + "</span>";
        it.text = v.text + '<span class="sst">' + v.stats.map(function (st) { return st[0] + " " + (st[0] === "Seats" ? st[1] : stars(st[1], 5)); }).join(" &nbsp; ") + " &nbsp; " + v.extra + "</span><span class=\"ssn\">For Free Drive, Endless Day and Two Players. Story days and challenges use the van.</span>";
      }
      out.push(it);
    });
    return out;
    function pick(key, name, icon, sw, text, cost, on, use) { var own = !!s.own[key]; return { name: name, icon: icon, sw: sw, text: text, cost: own ? null : cost, own: own, on: on, tag: on ? "On" : own ? "Yours" : null, buy: function () { s.own[key] = 1; use(); }, use: use }; }
  }
  function tab(i) {
    gtab = i; if (i === TABS.length - 1) Sm.makePics(G.renderer); var t = $("gtabs"), g = $("gitems"), list = items(), keepName = gsel && gsel.name, firstEl = null; t.innerHTML = ""; g.innerHTML = "";
    TABS.forEach(function (n, k) { var b = document.createElement("button"); b.textContent = n; if (k === i) b.className = "sel"; click(b, function () { gsel = null; tab(k); }); t.appendChild(b); });
    g.className = list.length <= 8 ? "few" : "";
    $("garcoins").innerHTML = coinsHtml();
    gsel = null;
    list.forEach(function (it) {
      var e = document.createElement("button"); e.className = "gi" + (it.on ? " on" : "") + (it.smash ? " smash" : "");
      e.innerHTML = (it.smash ? '<span class="smt">SMASH</span>' : "") + (it.html ? it.html : it.sw ? '<span class="sw" style="background:' + it.sw + '"></span>' : LT.pic(it.icon, "", it.name)) + '<span class="nm">' + it.name + (it.lvl ? " " + stars(it.lvl) : "") + '</span><span class="pr">' + (it.cost != null ? "$" + it.cost : it.tag || "") + "</span>";
      it.el = e; e._focus = function () { select(it); };
      click(e, function () { if (gsel === it && In.last !== "touch") act(); else { select(it); if (In.last !== "touch" && In.last !== "key" && In.last !== "pad") return; } });
      g.appendChild(e); if (it.name === keepName) firstEl = e; if (!firstEl && !keepName) firstEl = e;
    });
    setFocus(firstEl || g.firstChild);
  }
  function select(it) {
    if (gsel && gsel.el) gsel.el.classList.remove("sel"); gsel = it; it.el.classList.add("sel");
    $("ginfot").innerHTML = "<b>" + it.name + "</b>" + it.text; var b = $("gbuy");
    if (it.cost != null) { b.textContent = "Buy  $" + it.cost; b.disabled = sv().coins < it.cost; if (b.disabled) $("ginfot").innerHTML += " <i>You need $" + (it.cost - sv().coins) + " more.</i>"; }
    else if (it.use && it.own && !it.on) { b.textContent = "Use it"; b.disabled = false; }
    else { b.textContent = it.on ? "In use" : it.tag || "Yours"; b.disabled = true; }
    if (it.hear !== undefined) Sfx.honk(it.hear, false);
  }
  function act() {
    var it = gsel, s = sv(); if (!it) return;
    if (it.cost != null) {
      if (s.coins < it.cost) { Sfx.play("nope"); $("garsay").textContent = "Not enough tips yet. Go drive somebody somewhere!"; return; }
      s.coins -= it.cost; it.buy(); Sfx.play("buy"); $("garsay").textContent = LT.pick(["Ooh, good pick!", "Bolted on. Mostly straight.", "That's my favorite one.", "Done! Try not to scratch it."]);
      $("garpose").innerHTML = LT.pic(LT.pick(["court-thumbs", "court-wrench", "court-bolts"]), "", "Uncle Courtnee");
    } else if (it.use && it.own && !it.on) { it.use(); Sfx.play("ok"); } else return;
    LT.store(); tab(gtab);
  }
  function garageBack() {
    if (gfrom === "drive") { G.refit(); G.paused = false; show(null); var P = G.players[0]; if (P) { P.speed = 0; } return; }
    if (gfrom === "days") M.days(); else M.title();
  }

  // ------------------------------------------------------------------ look at the Blender models (?kit=page)
  function viewer(page) {
    var T = THREE, names = Object.keys(LT.KIT), cols = 4, rows = 3, per = cols * rows, list = q.m ? q.m.split(",") : names.slice(page * per, page * per + per), cells = [];
    list.forEach(function (n) {
      var sc = new T.Scene(); sc.background = new T.Color(0x9fd0f0);
      sc.add(new T.HemisphereLight(0xffffff, 0x8a9a7a, 1.1)); var d = new T.DirectionalLight(0xffffff, 1.2); d.position.set(0.6, 1, 0.8); sc.add(d);
      var gr = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshLambertMaterial({ color: 0x6aa85a })); gr.rotation.x = -Math.PI / 2; gr.position.y = -0.02; sc.add(gr);
      var o = LT.kitObject(n, { paint: "#ffc61a", tint: "#e0342a" }); o.rotation.y = q.rot ? +q.rot : 0.7; sc.add(o);
      var box = new T.Box3().setFromObject(o), c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3()), r = Math.max(s.x, s.z, s.y) * 1.25 + 0.6, cam = new T.PerspectiveCamera(40, 1.6, 0.05, 2000);
      cam.position.set(c.x + r * 0.35, c.y + r * 0.5, c.z + r * 1.1); cam.lookAt(c);
      cells.push({ sc: sc, cam: cam });
    });
    $("loadmsg").textContent = list.join("  |  "); $("loading").style.background = "none"; $("loading").style.justifyContent = "flex-end"; $("loading").querySelector("h2").style.display = "none"; $("loadmsg").style.fontSize = "13px"; $("loadmsg").style.color = "#000";
    M.viewer = function () {
      var R = G.renderer, w = Math.floor(G.vw / cols), h = Math.floor(G.vh / rows); R.setScissorTest(true);
      cells.forEach(function (c, i) { var x = (i % cols) * w, y = G.vh - h - Math.floor(i / cols) * h; R.setViewport(x, y, w, h); R.setScissor(x, y, w, h); c.cam.aspect = w / h; c.cam.updateProjectionMatrix(); R.render(c.sc, c.cam); });
    };
  }

  // ------------------------------------------------------------------ start-up and the frame loop
  function layout() {
    var w = window.innerWidth, h = window.innerHeight, turn = h > w, W = turn ? h : w, H = turn ? w : h;
    document.documentElement.classList.toggle("turn", turn);
    frameEl.style.setProperty("--u", Math.min(W / 160, H / 90) + "px");
    if (G.renderer) G.resize(W, H);
  }
  var lastT = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016); lastT = t;
    In.frame(); var m = In.menu();
    if (G.running && !cur) { if (m.pause) pause(); } else nav(m);
    if (M.viewer) M.viewer(); else if (G.running) G.frame(dt);
    Sfx.tick(); In.endFrame();
  }
  function boot() {
    frameEl = $("frame"); LT.loadSave();
    if (q.fresh) LT.save = LT.fresh();
    if (q.coins) LT.save.coins = +q.coins;
    if (q.unlock) { LT.save.space = 1; }
    if (q.veh) LT.save.veh = q.veh;        // test hook: ?veh=smashtruck or ?veh=smashship (with ?smash=1)
    if (LT.isTouch) document.documentElement.classList.add("touch");
    window.addEventListener("touchstart", function () { document.documentElement.classList.add("touch"); }, { passive: true });
    Sfx.setSound(!!LT.save.sound); Sfx.setMusic(!!LT.save.music);
    G.init($("c")); layout(); window.addEventListener("resize", layout); window.addEventListener("orientationchange", function () { setTimeout(layout, 200); });
    LT.bindTouch($("touch"));
    bgOf($("title"), "bg-menu"); bgOf($("days"), "bg-menu"); bgOf($("chals"), "map"); bgOf($("setup"), "bg-menu"); bgOf($("code"), "bg-menu"); bgOf($("loading"), "bg-menu");
    $("logobox").innerHTML = LT.img("logo") ? '<img class="logo" alt="Laurel\'s Mack Attack Taxi" src="' + LT.img("logo") + '">' : '<h1 class="logo">Laurel\'s Mack Attack Taxi</h1>';
    var acts = document.querySelectorAll("[data-act]"); for (var i = 0; i < acts.length; i++) (function (e) { click(e, function () { var f = ACT[e.getAttribute("data-act")]; if (f) f(); }); })(acts[i]);
    click($("storynext"), function () { if (++sq.i < sq.list.length) storyShow(); else sq.done(); });
    click($("storyback"), function () { if (sq.i > 0) { sq.i--; storyShow(); } else if (sq.back) sq.back(); });
    click($("garback"), garageBack); click($("gbuy"), act); click($("pausebtn"), pause); click($("codeok"), codeTry);
    document.addEventListener("visibilitychange", function () { if (document.hidden && G.running && !cur) pause(); });
    window.addEventListener("keydown", function (e) { if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].indexOf(e.code) >= 0) e.preventDefault(); if (e.code === "Enter" && document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    window.__game = { LT: LT, G: G, J: J, M: M, startDay: function (n) { var D = LT.DAYS[n - 1]; begin({ mode: "story", world: D.world, sky: D.sky, day: n, dayDef: D, traffic: D.traffic, farm: D.farm, closed: D.parade ? ["c10>C", "C>c12"] : [], easy: 0 }); },
      startChal: function (i) { begin(chalCfg(i)); }, begin: begin, screen: function () { return cur; }, ready: false };
    requestAnimationFrame(loop);
    Promise.all([LT.loadKit(), G.loadPeople()]).then(function () {
      window.__game.ready = true;
      if (q.kit !== undefined) { viewer(+q.kit || 0); return; }
      if (q.day) window.__game.startDay(Math.max(1, Math.min(20, +q.day)));
      else if (q.chal) window.__game.startChal(Math.max(1, Math.min(LT.CHALS.length, +q.chal)) - 1);
      else if (q.mode) begin({ mode: q.mode, world: q.world || "ohio", sky: q.sky || (q.world === "space" ? "space" : "morning"), traffic: 0.8, two: q.mode === "versus", day: 8 });
      else M.title();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

// ---- phones as controllers (pad/host.js): the wheel layout while driving, a menu pad the rest of the time
if (window.MackPad) {
  document.getElementById("bphone").hidden = false;
  MackPad.init({
    playing: function () { return !!(LT.G && LT.G.running && !LT.G.paused && !document.querySelector(".scr.on")); },
    wheel: { gas: [7], brake: [6], buttons: [{ b: 2, label: "Drift", side: "l" }, { b: 3, label: "Boost", side: "l" }, { b: 5, label: "Hop", side: "r" }, { b: 12, label: "Snack", side: "r" }, { b: 4, label: "Honk", side: "c" }] },
    pad: { labels: { 0: "Gas", 1: "Brake", 2: "Drift", 3: "Boost", 4: "Honk", 5: "Hop", 9: "Pause" }, extra: [{ b: 12, label: "Snack" }] }
  });
}

// Band Mode ("Play Together"): the join screen, who plays with what, and the band's results.
// Every keyboard half, controller, phone and touch seat is its own player. In the join screen and during a Band Mode
// song this file reads the keys and controllers (menus.js hands them over while Together.active() is true); the pause
// menu, the results and every other menu stay ordinary menus that any player's controller can work.
(function () {
  "use strict";
  var KG = window.KG, A = KG.Audio, G = KG.Game, UI = KG.UI, St = KG.Stage, $ = KG.$, el = KG.el, MP = window.MackPad;
  var T = KG.Together = {};
  var seats = [null, null, null, null];        // { dev: { type, key, index|player }, char, diff, mirror, ready, row, name }
  var cd = { on: false, t: 0, shown: -1 }, touchN = 0, wasActive = false;
  var prev = {}, rep = {}, gone = {}, song = null;
  var ROWS = 4;                                // the rows of a seat: who, level, flip, ready (with Smash Mode: + the Smash Guitar)
  function smashRow() { return KG.smashOn() ? 3 : -1; }
  function rows() { return KG.smashOn() ? 5 : ROWS; }
  var KB1 = { a: 0, s: 1, d: 2, f: 3, g: 4, "1": 0, "2": 1, "3": 2, "4": 3, "5": 4 }, KB2 = { j: 0, k: 1, l: 2, ";": 3, "'": 4 };

  T.seats = function () { return seats; };
  T.active = function () {
    if (UI.over || (MP && MP.isOpen && MP.isOpen())) return false;
    return UI.base === "band" || (UI.base === "play" && !!G.cur && G.cur.band);
  };
  function inLobby() { return UI.base === "band" && !UI.over; }
  function seatOf(key) { for (var i = 0; i < 4; i++) if (seats[i] && seats[i].dev.key === key) return i; return -1; }
  function playerOf(key) { var g = G.cur, i; if (!g || !g.band) return -1; for (i = 0; i < g.players.length; i++) if (g.players[i].dev.key === key) return i; return -1; }
  function joined() { return seats.filter(Boolean); }
  function taken(id, but) { for (var i = 0; i < 4; i++) if (seats[i] && i !== but && seats[i].char === id) return true; return false; }
  function freeChars(but) { return KG.bandChars().filter(function (c) { return !taken(c.id, but); }); }
  function devName(dev) {
    var t = dev.type;
    return t === "kb1" ? "Keys A S D F G" : t === "kb2" ? "Keys J K L ; '" : t === "gp" ? "Controller " + (dev.index + 1) : t === "ph" ? "Phone " + dev.player + (dev.name ? ": " + dev.name : "") : "Touch";
  }
  function devHint(dev) {
    var t = dev.type;
    return t === "kb1" ? "W S: up, down &nbsp; A D: change<br>Space: OK &nbsp; Q: leave" : t === "kb2" ? "Arrows: move and change<br>Enter: OK &nbsp; Backspace: leave" :
      t === "gp" || t === "ph" ? "D-pad: move and change<br>A: OK &nbsp; B: leave" : "Tap the arrows, then READY";
  }
  // what a player is called on the screen: the name typed on their phone, else who they play
  function nameFor(s) { return s.name && !/^Player \d+$/.test(s.name) ? s.name : KG.char(s.char).name; }
  function phoneInfo(n) { if (!MP) return null; var l = MP.players(), i; for (i = 0; i < l.length; i++) if (l[i].player === n) return l[i]; return null; }

  // ---------------------------------------------------------------- joining and leaving
  function join(dev) {
    if (seatOf(dev.key) >= 0) return;
    var i = seats.indexOf(null); if (i < 0) { A.sfx("no"); return; }
    var last = KG.save.bandLast[dev.key] || {}, free = freeChars(-1), c = null;
    free.forEach(function (x) { if (x.id === last.char) c = x; });
    if (!c) c = free[0];
    if (!c) { A.sfx("no"); return; }
    seats[i] = { dev: dev, char: c.id, diff: last.diff != null ? KG.clamp(last.diff | 0, 0, 3) : KG.save.diff, mirror: !!last.mirror, smash: !!last.smash && KG.smashOn(), ready: false, row: 0, name: dev.name || "" };
    A.init(); A.sfx("ok"); cd.on = false; draw();
    hello(i);
  }
  function leaveSeat(i) { if (!seats[i]) return; seats[i] = null; cd.on = false; A.sfx("back"); draw(); if (KG.Phone && KG.Phone.band) KG.Phone.band(); }
  T.leave = function () { cd.on = false; seats.forEach(function (s) { if (s) s.ready = false; }); };
  // a phone or controller that went away: in the join screen its seat is given up; in a song its lane waits
  T.devGone = function (key) {
    if (inLobby()) { var i = seatOf(key); if (i >= 0) leaveSeat(i); return; }
    var p = playerOf(key); if (p >= 0 && G.on) G.setAway(p, true);
  };
  T.devBack = function (key) { var p = playerOf(key); if (p >= 0 && G.cur && !G.cur.done) G.setAway(p, false); };
  // a little tune on the player's own instrument, so they hear who they are
  function hello(i) {
    var s = seats[i]; if (!s) return;
    var c = KG.char(s.char), P = c.id === "karah" ? A.BASSES[KG.save.bass] : A.SOUNDS[c.id];
    [0, 7, 12].forEach(function (st, k) { setTimeout(function () { A.free((c.part === "bass" ? 40 : 64) + st, P, 0.3); }, k * 110); });
    if (KG.Phone && KG.Phone.band) KG.Phone.band();
  }

  // what a seat does with: "up" "down" "left" "right" "ok" "back"
  function act(i, a) {
    var s = seats[i]; if (!s || !inLobby()) return;
    if (a === "back") { if (s.ready) { s.ready = false; cd.on = false; A.sfx("back"); draw(); } else leaveSeat(i); return; }
    if (s.ready) { if (a === "ok") { s.ready = false; cd.on = false; A.sfx("back"); draw(); } return; }
    var R = rows();
    if (a === "up") { s.row = (s.row + R - 1) % R; A.sfx("move"); }
    else if (a === "down") { s.row = (s.row + 1) % R; A.sfx("move"); }
    else if (a === "left" || a === "right") {
      var d = a === "left" ? -1 : 1;
      if (s.row === 0) { var free = freeChars(i), k = 0; free.forEach(function (c, j) { if (c.id === s.char) k = j; }); s.char = free[(k + d + free.length) % free.length].id; hello(i); }
      else if (s.row === 1) { s.diff = (s.diff + d + 4) % 4; A.sfx("move"); }
      else if (s.row === 2) { s.mirror = !s.mirror; A.sfx("move"); }
      else if (s.row === smashRow()) { s.smash = !s.smash; A.sfx(s.smash ? "buy" : "move"); }
      else return;
    } else if (a === "ok") {
      if (s.row === R - 1) { s.ready = true; A.sfx("ok"); remember(s); }
      else { s.row++; A.sfx("move"); }
    }
    draw();
  }
  function remember(s) { KG.save.bandLast[s.dev.key] = { char: s.char, diff: s.diff, mirror: s.mirror }; if (s.smash) KG.save.bandLast[s.dev.key].smash = 1; KG.store(); }
  function toggleNofail() { KG.save.nofail = !KG.save.nofail; KG.store(); A.sfx("move"); draw(); }
  function phones() { if (MP) { A.sfx("ok"); MP.open(); } }

  // ---------------------------------------------------------------- the join screen
  T.render = function () {
    song = KG.Songs.LIST[UI.ctx.song];
    KG.bg($("s-band"), "sprites/venue-0" + (KG.venueOf(UI.ctx.song) + 1));
    $("bandSong").textContent = song.t;
    cd.on = false;
    // a seat whose phone or controller is gone is given up; nobody is "ready" from last time
    seats.forEach(function (s, i) {
      if (!s) return;
      s.ready = false; s.row = rows() - 1; if (!KG.smashOn()) s.smash = false;
      if (s.dev.type === "ph") { var p = phoneInfo(s.dev.player); if (!p || !p.connected) seats[i] = null; else s.name = s.dev.name = p.name; }
      if (seats[i] && KG.bandChars().every(function (c) { return c.id !== s.char; })) seats[i] = null;
    });
    prev = {}; rep = {}; gone = {}; wasActive = false;
    draw();
  };
  function draw() {
    if (UI.base !== "band") return;
    var box = $("bandSlots"), ids = [], idx = [], roles, n = 0, ready = 0;
    seats.forEach(function (s, i) { if (s) { ids.push(s.char); idx.push(i); } });
    roles = KG.Songs.roles(ids);
    box.innerHTML = "";
    seats.forEach(function (s, i) {
      var e = el("div", "bslot"); e.dataset.i = i; e.style.setProperty("--c", G.PCOLORS[i]);
      if (!s) {
        e.innerHTML = '<button class="join"><span>Player ' + (i + 1) + "</span><b>Join in!</b><small>Keyboard: Space or Enter<br>Controller or phone: A<br>or tap here</small></button>";
      } else {
        n++; if (s.ready) ready++;
        var c = KG.char(s.char), D = KG.DIFFS[s.diff], part = roles[idx.indexOf(i)], lent = !KG.charOpen(c);
        e.className = "bslot on" + (s.ready ? " rdy" : "");
        var cur = function (r) { return !s.ready && s.row === r ? " cur" : ""; };
        e.innerHTML = '<div class="hd"><span class="pn">P' + (i + 1) + '</span><span class="dv"></span></div>' +
          '<div class="brow' + cur(0) + '" data-r="0"><button class="ar" data-a="left" tabindex="-1">&#9664;</button><div class="v">' + KG.imgHTML("sprites/face-" + c.id, "", "") + "<b>" + c.name + (lent ? " (guest)" : "") + "</b><small>" + c.inst + "</small><small>plays " + (KG.Songs.PARTNAME[part] || part) + '</small></div><button class="ar" data-a="right" tabindex="-1">&#9654;</button></div>' +
          '<div class="brow' + cur(1) + '" data-r="1"><button class="ar" data-a="left" tabindex="-1">&#9664;</button><div class="v"><b>' + D.name + "</b><small>" + D.lanes + " lanes" + '</small></div><button class="ar" data-a="right" tabindex="-1">&#9654;</button></div>' +
          '<button class="brow tog' + cur(2) + '" data-r="2" tabindex="-1">Flip lanes (lefty): ' + (s.mirror ? "ON" : "off") + "</button>" +
          (KG.smashOn() ? '<button class="brow tog sm' + (s.smash ? " smon" : "") + cur(3) + '" data-r="3" tabindex="-1">Smash Guitar: ' + (s.smash ? "ON" : "off") + "</button>" : "") +
          '<button class="brow go' + cur(rows() - 1) + '" data-r="' + (rows() - 1) + '" tabindex="-1">' + (s.ready ? "READY! &#10003;" : "Ready?") + "</button>" +
          '<div class="hint2">' + devHint(s.dev) + "</div>";
        e.querySelector(".dv").textContent = devName(s.dev);
      }
      box.appendChild(e);
    });
    $("bandNofail").innerHTML = "No-Fail: " + (KG.save.nofail ? "ON" : "off") + ' <i class="kb">N</i><i class="gp">X</i>';
    $("bandNofail").classList.toggle("sel", !!KG.save.nofail);
    var m = $("bandMsg");
    if (!n) { m.textContent = "Everybody press a button to join: Space or Enter, A on a controller or a phone, or tap a seat."; m.className = ""; }
    else if (ready < n) { m.textContent = n + (n === 1 ? " player" : " players") + " in. Pick who you are and how hard, then choose Ready. More can still join!"; m.className = ""; }
    else { m.className = "go"; if (!cd.on) { cd.on = true; cd.t = 3; cd.shown = -1; } }
  }
  function tick(dt) {
    if (!cd.on || !inLobby()) return;
    cd.t -= dt;
    var c = Math.ceil(cd.t);
    if (c !== cd.shown && c > 0) { cd.shown = c; $("bandMsg").textContent = "Everybody is ready! Starting in " + c + "..."; A.sfx("click"); }
    if (cd.t <= 0) { cd.on = false; start(); }
  }
  function start() {
    var list = [];
    seats.forEach(function (s, i) { if (s) list.push({ char: s.char, diff: s.diff, mirror: s.mirror, smash: !!s.smash && KG.smashOn(), dev: s.dev, name: nameFor(s), color: G.PCOLORS[i] }); });
    if (!list.length) return;
    KG.save.seen.help = 1;
    G.start({ song: UI.ctx.song, mode: "band", speed: 1, band: { players: list } });
  }
  T.start = start;

  // clicks and taps in the join screen
  $("bandSlots").addEventListener("click", function (e) {
    var sl = e.target.closest(".bslot"); if (!sl) return;
    var i = +sl.dataset.i, s = seats[i];
    A.init();
    if (!s) { join({ type: "touch", key: "touch" + (touchN++ % 4) }); return; }
    var a = e.target.closest("[data-a]"), r = e.target.closest("[data-r]");
    if (s.ready) { if (r && +r.dataset.r === rows() - 1) act(i, "ok"); return; }
    if (r) s.row = +r.dataset.r;
    if (a) act(i, a.dataset.a); else if (r && (s.row === 2 || s.row === smashRow())) act(i, "right"); else if (r && s.row === rows() - 1) act(i, "ok"); else draw();
  });
  $("bandNofail").onclick = toggleNofail;
  $("bandPhone").onclick = phones;

  // ---------------------------------------------------------------- keys
  // returns true when the key was used
  T.key = function (e, k, down) {
    if (inLobby()) return down ? lobbyKey(e, k) : false;
    var g = G.cur; if (!g || !g.band) return false;
    var p1 = playerOf("kb1"), p2 = playerOf("kb2");
    if (k in KB1) { if (p1 >= 0) { if (!down) G.release(KB1[k], p1); else if (!e.repeat) G.press(KB1[k], null, p1); } return true; }
    if (k in KB2) { if (p2 >= 0) { if (!down) G.release(KB2[k], p2); else if (!e.repeat) G.press(KB2[k], null, p2); } return true; }
    if (k === "Shift") { var pp = e.code === "ShiftRight" ? p2 : p1; if (pp >= 0) g.players[pp].shift = down; return true; }
    if (!down || !T.active()) return false;
    if (k === " " || k === "w") { if (p1 >= 0) G.star(p1); return true; }
    if (k === "Enter" || k === "i") { if (p2 >= 0) G.star(p2); return true; }
    if (k === "Escape" || k === "p") { G.pause(e.code === "KeyP" && p2 >= 0 && p1 < 0 ? p2 : p1 >= 0 ? p1 : p2 >= 0 ? p2 : null); return true; }
    return false;
  };
  function lobbyKey(e, k) {
    if (e.repeat && k !== "ArrowUp" && k !== "ArrowDown" && k !== "w" && k !== "s") return true;
    var i1 = seatOf("kb1"), i2 = seatOf("kb2"), m1 = { w: "up", s: "down", a: "left", d: "right", " ": "ok", f: "ok", q: "back" },
      m2 = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "ok", Backspace: "back", i: "up", k: "down", j: "left", l: "right", ";": "ok" };
    if (k === "Escape") { UI.back(); return true; }
    if (k === "n") { toggleNofail(); return true; }
    if (k === "p") { phones(); return true; }
    if (k in m1) { if (i1 < 0) { if (m1[k] !== "back") join({ type: "kb1", key: "kb1" }); } else act(i1, m1[k]); return true; }
    if (k in m2) { if (i2 < 0) { if (m2[k] !== "back") join({ type: "kb2", key: "kb2" }); } else act(i2, m2[k]); return true; }
    return false;
  }

  // ---------------------------------------------------------------- controllers and phones
  // called every frame while active; returns which buttons are down on any pad (menus.js keeps it, so a button held
  // when a menu comes up does not count as a fresh press there)
  T.pads = function (pads, dt) {
    var all = [], i, j, p, seen = {}, fresh = !wasActive, g = G.cur, lobby = inLobby();
    wasActive = true;
    for (i = 0; i < 17; i++) all[i] = false;
    if (lobby) tick(dt);
    for (i = 0; i < pads.length; i++) {
      p = pads[i]; if (!p || p.connected === false || !p.buttons) continue;
      var key = p.mackpad ? "ph" + p.player : "gp" + (p.index != null ? p.index : i), b = [], was = prev[key];
      for (j = 0; j < 17; j++) { b[j] = !!(p.buttons[j] && (p.buttons[j].pressed || p.buttons[j].value > 0.5)); if (b[j]) all[j] = true; }
      seen[key] = 1; prev[key] = b;
      if (!was || fresh) continue;                                    // first look at this pad: only remember what is held
      var lx = p.axes ? p.axes[0] || 0 : 0, ly = p.axes ? p.axes[1] || 0 : 0;
      if (lobby) lobbyPad(p, key, b, was, lx, ly, dt);
      else if (g && g.band && G.on && !G.paused) songPad(p, key, b, was);
    }
    // a controller that is not there any more (a phone says so itself: js/phone.js)
    var list = lobby ? joined().map(function (s) { return s.dev; }) : g && g.band ? g.players.map(function (P) { return P.dev; }) : [];
    list.forEach(function (d) {
      if (d.type !== "gp") return;
      if (seen[d.key]) { if (gone[d.key] > 0.6) T.devBack(d.key); gone[d.key] = 0; return; }
      var t = (gone[d.key] || 0) + dt; if (t > 0.6 && !(gone[d.key] > 0.6)) T.devGone(d.key); gone[d.key] = t;
    });
    return all;
  };
  T.idle = function () { wasActive = false; };
  function lobbyPad(p, key, b, was, lx, ly, dt) {
    function down(n) { return b[n] && !was[n]; }
    var i = seatOf(key), r = rep[key] || (rep[key] = { dx: 0, dy: 0, t: 0 });
    var dx = (b[15] || lx > 0.55 ? 1 : 0) - (b[14] || lx < -0.55 ? 1 : 0), dy = (b[13] || ly > 0.55 ? 1 : 0) - (b[12] || ly < -0.55 ? 1 : 0), go = false;
    if (dx !== r.dx || dy !== r.dy) { r.dx = dx; r.dy = dy; r.t = 0.4; go = !!(dx || dy); }
    else if (dx || dy) { r.t -= dt; if (r.t <= 0) { r.t = 0.2; go = true; } }
    if (down(0) || down(1) || down(2) || down(3) || down(9) || go) { if (!document.body.classList.contains("gp")) { document.body.classList.add("gp"); document.body.classList.remove("touch"); } A.init(); }
    if (i < 0) {
      if (down(0) || down(9)) join(p.mackpad ? { type: "ph", key: key, player: p.player, name: (phoneInfo(p.player) || {}).name || "" } : { type: "gp", key: key, index: p.index != null ? p.index : +key.slice(2) });
      else if (down(1)) UI.back();
    } else {
      if (go) act(i, dy ? (dy < 0 ? "up" : "down") : dx < 0 ? "left" : "right");
      if (down(0) || down(9)) act(i, "ok"); else if (down(1)) act(i, "back");
    }
    if (down(2)) toggleNofail(); else if (down(3)) phones();
  }
  function songPad(p, key, b, was) {
    var pi = playerOf(key), g = G.cur;
    function down(n) { return b[n] && !was[n]; }
    if (down(9)) { G.pause(pi >= 0 ? pi : null); return; }
    if (pi < 0 || p.mackpad) return;                                   // a phone plays with its strings (js/phone.js), not with pad buttons
    var P = g.players[pi], map = G.laneButtons(P.lanes), guitar = KG.save.pad === "guitar", l, k, w = 0;
    for (l = 0; l < P.lanes; l++) {
      var now = false, old = false;
      for (k = 0; k < map[l].length; k++) { if (b[map[l][k]]) now = true; if (was[map[l][k]]) old = true; }
      if (now && !old) G.press(l, null, pi); else if (!now && old) G.release(l, pi);
    }
    if (guitar ? down(8) : (down(3) || down(12))) G.star(pi);
    if (p.axes) for (k = 0; k < Math.min(4, p.axes.length); k++) w = Math.max(w, Math.abs(p.axes[k] || 0));
    G.whammy(w, pi);
  }

  // ---------------------------------------------------------------- touch (and the mouse) on a player's own lanes
  var hud = $("bandHud"), ptr = {};
  hud.addEventListener("pointerdown", function (e) {
    var sb = e.target.closest ? e.target.closest(".sb") : null, pd = e.target.closest ? e.target.closest(".pad") : null;
    if (sb) { e.preventDefault(); G.star(+sb.dataset.p); return; }
    if (!pd) return;
    e.preventDefault(); A.init();
    var pi = +pd.dataset.p, l = +pd.dataset.lane;
    ptr[e.pointerId] = { pi: pi, l: l, el: pd }; pd.classList.add("dn"); G.press(l, null, pi);
  });
  function up(e) { var q = ptr[e.pointerId]; if (!q) return; delete ptr[e.pointerId]; q.el.classList.remove("dn"); G.release(q.l, q.pi); }
  window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  hud.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  // ---------------------------------------------------------------- the band's results
  T.results = function (r, stars) {
    var btns = $("resBtns"); btns.innerHTML = "";
    function B(label, fn, gold) { var b = el("button", "btn nav" + (gold ? " gold" : ""), label); b.onclick = function () { A.sfx("ok"); UI.hideOver(); fn(); }; btns.appendChild(b); if (gold) b.setAttribute("data-first", ""); }
    var again = function (extra) { return function () { var o = {}; for (var k in r.o) o[k] = r.o[k]; if (extra) for (k in extra) o[k] = extra[k]; G.start(o); }; };
    var lost = r.why === "fail", pct = Math.round(r.pct * 100);
    $("resSong").textContent = r.song.t + "  -  " + KG.BANDS[KG.save.band % KG.BANDS.length] + "  -  " + r.n + (r.n === 1 ? " player" : " players");
    $("resTitle").textContent = lost ? "The crowd wandered off..." : r.gold ? "PERFECT! The whole band, every note!" : r.stars >= 4 ? "The band rocked it!" : r.stars >= 3 ? "Great show, band!" : "Song finished!";
    $("resStars").innerHTML = lost ? "" : stars(r.stars, r.gold); $("resStars").className = "stars" + (r.gold ? " gold" : "");
    $("resBandLine").innerHTML = "Band score <b>" + KG.fmt(r.score) + "</b> &nbsp; " + pct + "% of the notes" + (r.bandPower ? " &nbsp; Band Power x" + r.bandPower : "") + (r.picks ? " &nbsp; +" + r.picks + " picks" : "") + (r.smash ? " &nbsp;" + KG.smashTag("SMASH SCORE") : "") +
      "<br><small>" + (lost ? "No worries! Try again, pick easier levels, or turn on No-Fail so the song never stops." : r.gold ? "Gold band stars! Nobody missed a note." : r.smash ? (r.newBest ? "A new best Smash band score! " : "") + "Scores made with a Smash Guitar are kept apart from the ordinary best band scores." : r.newBest ? "A new best band score!" : r.stars < 3 ? "3 band stars at 70% of the notes. Everybody counts the same, whatever level they play." : "Band stars are kept apart from solo stars.") + "</small>";
    var box = $("resBand"); box.innerHTML = "";
    r.players.forEach(function (p) {
      var e = el("div", "rp"); e.style.setProperty("--c", p.color);
      e.innerHTML = KG.imgHTML("sprites/face-" + p.id, "", "") + "<b></b>" + (p.smash ? KG.smashTag("SMASH GUITAR") : "") + "<span class='aw'>" + p.award + "</span><span class='sc'>" + KG.fmt(p.score) + "</span><small>" + Math.round(p.pct * 100) + "% &nbsp; best run " + p.best + "</small><small>" + KG.DIFFS[p.diff].name + ", " + (KG.Songs.PARTNAME[p.part] || p.part) + "</small>";
      e.querySelector("b").textContent = "P" + (p.i + 1) + " " + p.name;
      box.appendChild(e);
    });
    var toList = function () { if (UI.ctx.bandFrom !== "setup") UI.ctx.mode = "band"; UI.show("venue"); };
    if (lost) {
      B("Try again", again(), true);
      B("Try again with No-Fail", function () { KG.save.nofail = true; KG.store(); again({ nofail: true })(); });
    } else B("Next song", toList, true), B("Play it again", again());
    B("Change players or levels", function () { UI.show("band"); });
    if (lost) B("Song list", toList);
    UI.show("results");
  };

  // ---------------------------------------------------------------- for the tests: ?band=karah.1,felix.0&bdev=kb1,kb2&song=3&auto=1,0.6
  // (karah.1.s : with the Smash Guitar, when Smash Mode is unlocked)
  // list: [{ char, diff, dev: "kb1"|"kb2"|"gp0"|"ph1"|"touch", mirror }]
  T.quick = function (list, songId, extra) {
    UI.ctx.song = songId; UI.ctx.venue = KG.venueOf(songId); UI.ctx.mode = "band"; UI.ctx.bandFrom = "venue"; KG.save.seen.help = 1;
    seats = [null, null, null, null];
    list.slice(0, 4).forEach(function (q, i) {
      var d = q.dev || "touch" + i, t = d.slice(0, 2) === "gp" ? "gp" : d.slice(0, 2) === "ph" ? "ph" : d.slice(0, 5) === "touch" ? "touch" : d;
      var dev = { type: t, key: t === "touch" ? "touch" + i : d }; if (t === "gp") dev.index = +d.slice(2); if (t === "ph") { dev.player = +d.slice(2); dev.name = (phoneInfo(dev.player) || {}).name || ""; }
      seats[i] = { dev: dev, char: q.char, diff: q.diff | 0, mirror: !!q.mirror, smash: !!q.smash && KG.smashOn(), ready: true, row: 3, name: dev.name || "" };
    });
    var o = { song: songId, mode: "band", speed: 1, band: { players: seats.filter(Boolean).map(function (s, i) { return { char: s.char, diff: s.diff, mirror: s.mirror, smash: s.smash, dev: s.dev, name: nameFor(s), color: G.PCOLORS[i] }; }) } };
    if (extra) for (var k in extra) o[k] = extra[k];
    G.start(o);
  };
  if (KG.Q.band && KG.Q.song != null) {
    var devs = (KG.Q.bdev || "").split(",");
    if (KG.Q.auto && KG.Q.auto.indexOf(",") >= 0) G.auto(KG.Q.auto.split(",").map(parseFloat));
    if (KG.Q.autostar) G.autoStar = KG.Q.autostar;
    KG.Models.loadProps().then(function () {
      T.quick(KG.Q.band.split(",").map(function (x, i) { var q = x.split("."); return { char: q[0], diff: +q[1] || 0, dev: devs[i] || null, smash: q[2] === "s" }; }), +KG.Q.song, KG.Q.nofail != null ? { nofail: KG.Q.nofail === "1" } : null);
    });
  }
})();

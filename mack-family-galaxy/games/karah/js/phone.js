// A phone as the bass (MackPad, see ../../pad/README.md). The phone shows the song's lanes as strings: a pluck or a
// strum is a lane press, a finger kept on the string holds a long note. Out of a song the phone is a menu pad, which
// the ordinary controller code in menus.js reads. Everything here does nothing when no phone has joined.
// Alone, the phone with the lowest player number plays ("the lead"). In Band Mode (js/together.js) every phone that
// took a seat is its own player: its plucks go to its own highway, and it is told its own score.
(function () {
  "use strict";
  var KG = window.KG, G = KG.Game, UI = KG.UI, A = KG.Audio, MP = window.MackPad;
  var P = KG.Phone = { ok: !!MP };
  var leadNow = 0, sent = {}, lastHud = 0, lastMiss = {}, lagSeen = {}, downs = {};
  // the picture of the bass on the phone follows who is playing (pad/art/skin-*.webp; Karah has the purple star bass)
  var SKIN = { karah: "karah", felix: "felix", oliver: "oliver", eli: "eli", laurel: "laurel", rick: "rick", courtnee: "courtnee" };

  P.lead = function () { return leadNow; };                 // the phone that plays: the lowest player number that is connected
  P.count = function () { return MP ? MP.count() : 0; };
  P.open = function () { if (MP) MP.open(); };
  if (!MP) { document.body.classList.add("nophone"); return; }

  function findLead() { var l = MP.players(), i; for (i = 0; i < l.length; i++) if (l[i].connected) return l[i].player; return 0; }
  function inSong() { return !!(G.on && !G.paused && UI.base === "play" && !UI.over); }
  function delay() { return KG.clamp(+KG.save.padDelay || 0, 0, 300) / 1000; }
  function now() { return window.performance && performance.now ? performance.now() : Date.now(); }
  function band() { return G.cur && G.cur.band ? G.cur : null; }
  // which player of the song this phone is: alone the lead phone is player 0; in Band Mode the one who took a seat with it
  function playerOf(n) {
    var g = band(), i;
    if (!g) return n === leadNow ? 0 : -1;
    for (i = 0; i < g.players.length; i++) if (g.players[i].dev.type === "ph" && g.players[i].dev.player === n) return i;
    return -1;
  }
  function phoneOf(pi) { var g = band(); if (!g) return pi === 0 ? leadNow : 0; var d = g.players[pi] && g.players[pi].dev; return d && d.type === "ph" ? d.player : 0; }
  function down(n) { return downs[n] || (downs[n] = [0, 0, 0, 0, 0]); }

  // the phone's strings: as many as the song has lanes, left to right, in the lanes' colours. No pad buttons are
  // pressed for the lanes or for Star Power (button 16 is not used by the game): the string / star events below are the
  // one and only path, so a pluck can never count twice.
  // (MackPad gives every phone the same picture. In Band Mode with phones on different levels the phones show the most
  // lanes any phone player has; a player with fewer lanes uses the first ones, and their phone says so.)
  // smash: the Smash Guitar is on for whoever plays on the phones: the phone's lane buttons are purple and green too
  // (KG.SMASH.phone: the purple and the lime the phone has painted buttons for). The phone's own page is not changed.
  function layout(lanes, who, smash) {
    MP.set({ layout: "bass", playing: inSong, bass: { lanes: lanes, buttons: [], colors: (smash ? KG.SMASH.phone : KG.LANE_COLORS).slice(0, lanes), star: 16, skin: SKIN[who || KG.save.char] || "karah" } });
  }
  P.relayout = function () { if (!band()) layout(G.cur && G.on ? G.cur.lanes : KG.DIFFS[KG.save.diff] ? KG.DIFFS[KG.save.diff].lanes : 4, null, KG.smashSkin()); };
  MP.init({ game: "Karah and the Cosmic Low End" });
  layout(KG.DIFFS[KG.save.diff] ? KG.DIFFS[KG.save.diff].lanes : 4, null, KG.smashSkin());
  function bandLayout(g) {
    // (every phone gets the same picture: the lanes are purple and green only when every phone player has the Smash Guitar)
    var lanes = 0, who = null, sm = true;
    g.players.forEach(function (pl) { if (pl.dev.type === "ph") { lanes = Math.max(lanes, pl.lanes); who = who || pl.ch.id; if (!pl.smash) sm = false; } });
    if (lanes) layout(lanes, who, sm); else layout(g.players[0].lanes, g.players[0].ch.id, g.players[0].smash);
    return lanes;
  }

  // ---- plucks. The phone puts its own time on each pluck and MackPad turns that into this page's clock (e.at, see
  // pad/host.js), so the trip through the network is taken off by itself: the pluck is judged at the song time the
  // finger touched. The "Phone delay" from the options is taken off on top of that. An older controller page sends no
  // time; then e.timed is false and the time used is the song clock when the message arrives, as before.
  // A guess is never allowed to move a pluck by more than 250 ms. Every phone has its own measure of how late it runs.
  function ago(e) {
    var s = e && e.timed && typeof e.at === "number" ? KG.clamp(now() - e.at, 0, 250) / 1000 : 0, n = e ? e.player : 0;
    lagSeen[n] = Math.max(s, (lagSeen[n] || 0) * 0.9);
    return s;
  }
  MP.on("string", function (e) {
    var pi = playerOf(e.player);
    if (pi < 0 || UI.base !== "play" || UI.over) return;
    var l = e.lane | 0, d = down(e.player); if (l < 0 || l > 4) return;
    if (e.type === "pluck") {
      A.init();
      if (d[l]) G.release(l, pi);
      d[l] = 1;
      var back = ago(e);
      G.press(l, G.on && !G.paused ? G.now() - back - delay() : null, pi);
    } else { d[l] = 0; G.release(l, pi); }
  });
  MP.on("star", function (e) { var pi = playerOf(e.player); if (pi >= 0 && UI.base === "play" && !UI.over) G.star(pi); });
  // tapping along on the phone in the "Phone delay" test
  // (the tap is timed from when the finger touched, so the test measures only what is left over after the network)
  MP.on("button", function (e) {
    if (!(e.pressed && UI.cal && UI.cal.on && UI.cal.mode === "pad" && UI.base === "calib")) return;
    var back = ago(e), real = A.now;
    if (back > 0) A.now = function () { return real.call(A) - back; };
    try { UI.calTap(true); } finally { A.now = real; }
  });
  function letGo(n) {
    for (var k in downs) if (n == null || +k === n) { var pi = playerOf(+k); for (var i = 0; i < 5; i++) if (downs[k][i]) { downs[k][i] = 0; if (pi >= 0) G.release(i, pi); } }
  }

  // a note is not called missed until a pluck sent in time could have arrived
  G.grace = function (pi) {
    var g = band();
    if (!g) return MP.active ? delay() + Math.min(0.25, lagSeen[leadNow] || 0) : 0;
    var n = phoneOf(pi); return n ? delay() + Math.min(0.25, lagSeen[n] || 0) : 0;
  };

  // ---- what the phone is told (small, and only when something changed)
  function fresh() { sent = {}; lastHud = 0; }
  G.onStart = function (g) {
    letGo(); fresh();
    if (!g.band) return layout(g.lanes, null, g.players[0].smash);
    var lanes = bandLayout(g);
    g.players.forEach(function (pl, i) {
      if (pl.dev.type !== "ph") return;
      MP.send(pl.dev.player, { flash: pl.color, text: "P" + (i + 1) + " " + pl.ch.name + ": " + pl.ch.inst + (pl.lanes < lanes ? ". Use the first " + pl.lanes + " strings" : ""), hold: true });
    });
  };
  G.onHit = function (lane, g, pi) { var n = phoneOf(pi || 0); if (n && (band() || MP.active)) MP.send(n, { hit: lane }); };
  G.onMiss = function (lane, g, pi) {
    var n = phoneOf(pi || 0), t = now(); if (!n || !(band() || MP.active) || t - (lastMiss[n] || 0) < 250) return;       // at most four buzzes a second
    lastMiss[n] = t; MP.send(n, { miss: lane });
  };
  G.onStar = function () { if (P.count()) MP.send(0, { flash: "#ffd23f", rumble: [60, 40, 120] }); };
  G.onBandPower = function () { if (P.count()) MP.send(0, { flash: "#ffffff", rumble: [80, 40, 80, 40, 200] }); };
  function hudText(g, pl, lanes) {
    if (g.free) return "Jam Room: play anything!";
    var x = g.band ? (pl.mult + (g.sync ? 1 : 0)) * (g.bandPower ? (pl.sp ? 3 : 2) : (pl.sp ? 2 : 1)) : pl.mult * (pl.sp ? 2 : 1), star = Math.round(pl.spFill * 20) / 20;
    if (g.band && pl.away) return "Welcome back!";
    if (g.band && pl.out) return "Taking a breather...";
    return (g.band ? "P" + (pl.i + 1) + " " + pl.name + "   " : "") + KG.fmt(pl.score) + "   x" + x + (pl.streak >= 5 ? "   " + pl.streak + " in a row" : "") +
      (g.bandPower ? "   BAND POWER!" : pl.sp ? "   STAR POWER!" : star >= 0.5 ? "   Star Power ready!" : "") + (g.band && lanes && pl.lanes < lanes ? "   (first " + pl.lanes + " strings)" : "");
  }
  G.onHud = function (g) {
    var t = now(); if (t - lastHud < 250 || !P.count()) return;
    lastHud = t;
    var lanes = 0; if (g.band) g.players.forEach(function (pl) { if (pl.dev.type === "ph") lanes = Math.max(lanes, pl.lanes); });
    (g.band ? g.players : [g.players[0]]).forEach(function (pl, i) {
      var n = g.band ? (pl.dev.type === "ph" ? pl.dev.player : -1) : 0; if (n < 0) return;
      var star = g.free ? 0 : Math.round(pl.spFill * 20) / 20, text = hudText(g, pl, lanes), m = {}, any = false, c = sent[n] || (sent[n] = { star: -1, text: "" });
      if (star !== c.star) { c.star = m.star = star; any = true; }
      if (text !== c.text) { c.text = m.text = text; m.hold = true; any = true; }
      if (any) MP.send(n, m);
    });
  };
  G.onEnd = function (g) {
    letGo();
    if (P.count()) {
      if (g.band) { MP.send(0, { star: 0, text: "Band score " + KG.fmt(G.bandScore()) }); g.players.forEach(function (pl) { if (pl.dev.type === "ph") MP.send(pl.dev.player, { star: 0, text: pl.name + ": " + KG.fmt(pl.score) + "   Band " + KG.fmt(G.bandScore()), hold: true }); }); }
      else MP.send(0, { star: 0, text: g.free ? "Nice jam!" : "Score " + KG.fmt(g.score) });
    }
    fresh();
  };
  // Band Mode join screen: tell every seated phone who it is
  P.band = function () {
    if (!KG.Together) return;
    KG.Together.seats().forEach(function (s, i) { if (s && s.dev.type === "ph") MP.send(s.dev.player, { flash: G.PCOLORS[i], text: "Player " + (i + 1) + ": " + KG.char(s.char).name + ", " + KG.DIFFS[s.diff].name, hold: true }); });
  };

  // ---- phones coming and going
  function label() {
    var n = P.count(), l = MP.players().filter(function (p) { return p.connected; })[0];
    var t = n ? "Phone bass: " + (l ? l.name : "") + (n > 1 ? " +" + (n - 1) : "") + " connected" : "Use your phone as the bass";
    Array.prototype.forEach.call(document.querySelectorAll(".phoneBtn"), function (b) { b.classList.toggle("linked", n > 0); if (b.id !== "setupPhone") b.textContent = t; else b.textContent = n ? "Phone bass: on" : "Phone bass"; });
  }
  // Alone: the bass player's phone dropped out, so the song waits for it. Band Mode: only that player's lane waits
  // ("the band covers for you") and the song goes on; when the phone wakes up its lane carries on. In the join
  // screen a phone that leaves gives up its seat.
  MP.on("leave", function (e) {
    if (band() || UI.base === "band") { letGo(e.player); if (KG.Together) KG.Together.devGone("ph" + e.player); return; }
    if (e.player === leadNow) { letGo(); if (inSong()) G.pause(); }
  });
  MP.on("change", function () { var was = leadNow; leadNow = findLead(); if (was !== leadNow && !band()) letGo(); fresh(); label(); });
  MP.on("join", function (e) {
    leadNow = findLead(); fresh(); label();
    if (band() && KG.Together) { KG.Together.devBack("ph" + e.player); var g = band(); if (g && !g.done) bandLayout(g); }
  });
  MP.on("open", function () { letGo(); if (inSong()) G.pause(); });                                   // the panel covers the song
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".phoneBtn") : null;
    if (b) { A.init(); A.sfx("ok"); MP.open(); }
  });
  leadNow = findLead(); label();
})();

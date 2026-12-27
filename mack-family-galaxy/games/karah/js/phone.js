// A phone as the bass (MackPad, see ../../pad/README.md). The phone shows the song's lanes as strings: a pluck or a
// strum is a lane press, a finger kept on the string holds a long note. Out of a song the phone is a menu pad, which
// the ordinary controller code in menus.js reads. Everything here does nothing when no phone has joined.
(function () {
  "use strict";
  var KG = window.KG, G = KG.Game, UI = KG.UI, A = KG.Audio, MP = window.MackPad;
  var P = KG.Phone = { ok: !!MP };
  var leadNow = 0, down = [0, 0, 0, 0, 0], sent = { star: -1, text: "" }, lastHud = 0, lastMiss = 0, lagSeen = 0;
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

  // the phone's strings: as many as the song has lanes, left to right, in the lanes' colours. No pad buttons are
  // pressed for the lanes or for Star Power (button 16 is not used by the game): the string / star events below are the
  // one and only path, so a pluck can never count twice.
  function layout(lanes) {
    MP.set({ layout: "bass", playing: inSong, bass: { lanes: lanes, buttons: [], colors: KG.LANE_COLORS.slice(0, lanes), star: 16, skin: SKIN[KG.save.char] || "karah" } });
  }
  MP.init({ game: "Karah and the Cosmic Low End" });
  layout(KG.DIFFS[KG.save.diff] ? KG.DIFFS[KG.save.diff].lanes : 4);

  // ---- plucks. The phone puts its own time on each pluck and MackPad turns that into this page's clock (e.at, see
  // pad/host.js), so the trip through the network is taken off by itself: the pluck is judged at the song time the
  // finger touched. The "Phone delay" from the options is taken off on top of that. An older controller page sends no
  // time; then e.timed is false and the time used is the song clock when the message arrives, as before.
  // A guess is never allowed to move a pluck by more than 250 ms.
  function ago(e) {
    var s = e && e.timed && typeof e.at === "number" ? KG.clamp(now() - e.at, 0, 250) / 1000 : 0;
    lagSeen = Math.max(s, lagSeen * 0.9);
    return s;
  }
  MP.on("string", function (e) {
    if (e.player !== leadNow || UI.base !== "play" || UI.over) return;
    var l = e.lane | 0; if (l < 0 || l > 4) return;
    if (e.type === "pluck") {
      A.init();
      if (down[l]) G.release(l);
      down[l] = 1;
      var back = ago(e);
      G.press(l, G.on && !G.paused ? G.now() - back - delay() : null);
    } else { down[l] = 0; G.release(l); }
  });
  MP.on("star", function (e) { if (e.player === leadNow && UI.base === "play" && !UI.over) G.star(); });
  // tapping along on the phone in the "Phone delay" test
  // (the tap is timed from when the finger touched, so the test measures only what is left over after the network)
  MP.on("button", function (e) {
    if (!(e.pressed && UI.cal && UI.cal.on && UI.cal.mode === "pad" && UI.base === "calib")) return;
    var back = ago(e), real = A.now;
    if (back > 0) A.now = function () { return real.call(A) - back; };
    try { UI.calTap(true); } finally { A.now = real; }
  });
  function letGo() { for (var i = 0; i < 5; i++) if (down[i]) { down[i] = 0; G.release(i); } }

  // a note is not called missed until a pluck sent in time could have arrived
  G.grace = function () { return MP.active ? delay() + Math.min(0.25, lagSeen) : 0; };

  // ---- what the phone is told (small, and only when something changed)
  function fresh() { sent.star = -1; sent.text = ""; lastHud = 0; }
  G.onStart = function (g) { letGo(); layout(g.lanes); fresh(); };
  G.onHit = function (lane) { if (leadNow && MP.active) MP.send(leadNow, { hit: lane }); };
  G.onMiss = function (lane) {
    var t = now(); if (!leadNow || !MP.active || t - lastMiss < 250) return;       // at most four buzzes a second
    lastMiss = t; MP.send(leadNow, { miss: lane });
  };
  G.onStar = function () { if (P.count()) MP.send(0, { flash: "#ffd23f", rumble: [60, 40, 120] }); };
  G.onHud = function (g) {
    var t = now(); if (t - lastHud < 250 || !P.count()) return;
    lastHud = t;
    var star = g.free ? 0 : Math.round(g.spFill * 20) / 20, m = {}, any = false;
    var text = g.free ? "Jam Room: play anything!" : KG.fmt(g.score) + "   x" + g.mult * (g.sp ? 2 : 1) + (g.streak >= 5 ? "   " + g.streak + " in a row" : "") + (g.sp ? "   STAR POWER!" : star >= 0.5 ? "   Star Power ready!" : "");
    if (star !== sent.star) { sent.star = m.star = star; any = true; }
    if (text !== sent.text) { sent.text = m.text = text; m.hold = true; any = true; }
    if (any) MP.send(0, m);
  };
  G.onEnd = function (g) { letGo(); if (P.count()) MP.send(0, { star: 0, text: g.free ? "Nice jam!" : "Score " + KG.fmt(g.score) }); fresh(); };

  // ---- phones coming and going
  function label() {
    var n = P.count(), l = MP.players().filter(function (p) { return p.connected; })[0];
    var t = n ? "Phone bass: " + (l ? l.name : "") + (n > 1 ? " +" + (n - 1) : "") + " connected" : "Use your phone as the bass";
    Array.prototype.forEach.call(document.querySelectorAll(".phoneBtn"), function (b) { b.classList.toggle("linked", n > 0); if (b.id !== "setupPhone") b.textContent = t; else b.textContent = n ? "Phone bass: on" : "Phone bass"; });
  }
  MP.on("leave", function (e) { if (e.player === leadNow) { letGo(); if (inSong()) G.pause(); } });   // the bass player's phone dropped out: wait for it
  MP.on("change", function () { var was = leadNow; leadNow = findLead(); if (was !== leadNow) letGo(); fresh(); label(); });
  MP.on("join", function () { leadNow = findLead(); fresh(); label(); });
  MP.on("open", function () { letGo(); if (inSong()) G.pause(); });                                   // the panel covers the song
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".phoneBtn") : null;
    if (b) { A.init(); A.sfx("ok"); MP.open(); }
  });
  leadNow = findLead(); label();
})();

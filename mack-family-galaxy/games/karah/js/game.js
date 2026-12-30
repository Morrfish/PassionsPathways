// Playing a song: timing, hits and misses, score, groove, star power, duels, the jam room, and Band Mode.
// The song (g) holds what everybody shares: the music, the clock, the crowd meter. Each player (g.players[i]) holds
// their own chart, lanes, score, streak, star power and held notes. Alone there is one player; Band Mode has up to four.
(function () {
  "use strict";
  var KG = window.KG, A = KG.Audio, St = KG.Stage, $ = KG.$;
  var G = KG.Game = { on: false, paused: false };
  var g = null;                 // the song being played
  var hudCache = {};
  G.PCOLORS = ["#27d3c3", "#ff3f9a", "#ffc928", "#b47aff"];       // player 1..4 in Band Mode
  var BP_WINDOW = 4;            // Star Power fired within this many seconds of a band-mate's becomes Band Power
  var SYNC_STREAK = 8;          // everybody at this streak or more: the whole band gets +1 on the multiplier
  var OUT_BEATS = 16;           // a player who dropped out comes back by themselves after this many beats

  function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
  function setW(id, v) { v = Math.round(v * 100); if (hudCache[id] !== v) { hudCache[id] = v; $(id).style.width = v + "%"; } }

  // ---------------------------------------------------------------- lane buttons for each way of playing
  G.laneNames = function (n) {
    var kb = ["A", "S", "D", "F", "G"].slice(0, n), pad, mode = KG.save.pad;
    if (mode === "guitar") pad = ["Green", "Red", "Yellow", "Blue", "Orange"].slice(0, n);
    else pad = n === 3 ? ["X", "A", "B"] : n === 4 ? ["LB", "X", "A", "B"] : ["LB", "X", "A", "B", "RB"];
    return { kb: kb, pad: pad };
  };
  // gamepad button numbers for each lane (any of them works)
  G.laneButtons = function (n) {
    if (KG.save.pad === "guitar") return [[0], [1], [3], [2], [4]].slice(0, n);
    var X = [2, 14], Aa = [0, 13], B = [1, 15], LB = [4, 6], RB = [5, 7];
    return n === 3 ? [X, Aa, B] : n === 4 ? [LB, X, Aa, B] : [LB, X, Aa, B, RB];
  };
  // Band Mode: what is written on a player's lanes, and on their Star Power button, for the thing they play with
  G.devLanes = function (dev, n) {
    var t = dev && dev.type, i, out = [];
    if (t === "kb1") return ["A", "S", "D", "F", "G"].slice(0, n);
    if (t === "kb2") return ["J", "K", "L", ";", "'"].slice(0, n);
    if (t === "gp") { var nm = G.laneNames(n).pad; return KG.save.pad === "guitar" ? nm.map(function (x) { return x.slice(0, 1); }) : nm; }
    if (t === "ph") { for (i = 0; i < n; i++) out.push(String(i + 1)); return out; }
    for (i = 0; i < n; i++) out.push("");
    return out;
  };
  G.devStar = function (dev) { var t = dev && dev.type; return t === "kb1" ? "Space" : t === "kb2" ? "Enter" : t === "gp" ? (KG.save.pad === "guitar" ? "Select" : "Y") : t === "ph" ? "Star" : "Tap"; };

  // ---------------------------------------------------------------- starting
  function mkPlayer(i, ch, part, diff, opt) {
    var D = KG.DIFFS[diff];
    return {
      i: i, ch: ch, part: part, diff: diff, D: D, lanes: D.lanes, chart: [], first: 0, missFrom: 0, score: 0, streak: 0, best: 0, hits: 0, misses: 0, total: 0,
      mult: 1, groove: 0, sp: false, spFill: 0, spAt: -99, phraseBad: {}, whammy: 0, pressed: [false, false, false, false, false], hold: [null, null, null, null, null],
      dev: opt.dev || { type: "all" }, name: opt.name || ch.name, color: opt.color || G.PCOLORS[i % 4], mirror: !!opt.mirror,
      nerve: 0.6, out: false, outUntil: 0, away: false, off: 0, perfect: 0, sumAbs: 0, stars: 0, saves: 0, judgeT: 0, shift: false,
      // Smash Mode: the purple and green Smash Guitar. Its Star Power never runs out.
      smash: !!opt.smash && KG.smashOn(), cols: opt.smash && KG.smashOn() ? KG.SMASH.lanes : KG.LANE_COLORS
    };
  }
  // the old names (g.score, g.lanes, g.chart...) still work: they are the first player's
  var ALIAS = ["ch", "part", "diff", "D", "lanes", "chart", "first", "missFrom", "score", "streak", "best", "hits", "misses", "total", "mult", "groove", "sp", "spFill", "phraseBad", "whammy"];
  function alias(o) {
    ALIAS.forEach(function (k) { Object.defineProperty(o, k, { get: function () { return o.players[0][k]; }, set: function (v) { o.players[0][k] = v; }, enumerable: true }); });
  }

  // o: { song (index) | jam (saved jam) | free (jam room set-up), mode: "tour"|"quick"|"jam"|"band", diff, speed, nofail,
  //      band: { players: [{ char, diff, dev, name, color, mirror }] } }
  G.start = function (o) {
    var band = !!(o.band && o.band.players && o.band.players.length), list = band ? o.band.players : [{ char: KG.save.char, diff: o.diff == null ? KG.save.diff : o.diff, smash: KG.smashSkin() }];
    var song, built, players = [], speed = o.speed || 1, k = 1 / speed, i;
    if (o.free || o.jam) {
      var j = o.free || o.jam, P0 = mkPlayer(0, KG.char(KG.save.char), "bass", list[0].diff, { smash: list[0].smash });
      song = { id: 90 + j.st, t: o.free ? "Jam Room" : j.name, st: KG.JAMSTYLES[j.st].st, bpm: KG.JAMSTYLES[j.st].bpm, key: 4, mode: "min", A: "i i bVII i", B: "bVI bVII i i", C: "bVI bVII i i", form: "AABAABAB" };
      built = KG.Songs.build(song, {}); P0.lanes = 5;
      built.parts.bass = (o.jam ? j.notes : []).map(function (n) { return { b: n[0], d: Math.max(0.25, n[2]), p: jamPitch(n[1]), chart: true, lane: n[1] }; });
      P0.chart = built.parts.bass.map(function (n, i) { return { t: n.b * built.spb, lane: n.lane, dur: n.d >= 0.75 ? n.d * built.spb : 0, pi: i, b: n.b, sec: 0 }; });
      players.push(P0); band = false;
    } else {
      song = KG.Songs.LIST[o.song];
      var ids = list.map(function (p) { return p.char; }), roles = band ? KG.Songs.roles(ids) : [KG.char(ids[0]).part];
      built = KG.Songs.build(song, { strum: roles.indexOf("rhythm") >= 0 });
      list.forEach(function (p, i) {
        var P = mkPlayer(i, KG.char(p.char), roles[i], KG.clamp(p.diff | 0, 0, 3), p);
        KG.Songs.derive(built, P.part);
        P.chart = KG.Songs.chart(built, P.part, P.diff, P.lanes);
        if (P.mirror) P.chart.forEach(function (c) { c.lane = P.lanes - 1 - c.lane; });
        built.parts[P.part].forEach(function (n) { n.rv = false; });
        players.push(P);
      });
      if (song.duel && !band) built.sections.forEach(function (s) { if (s.turn === "rival") built.parts[players[0].part].forEach(function (n) { if (n.b >= s.b0 - 0.001 && n.b < s.b1 - 0.001) n.rv = true; }); });
    }
    players.forEach(function (P) { P.chart.forEach(function (c) { c.t *= k; c.dur *= k; c.hit = c.missed = c.holding = false; c.skip = null; c.gone = false; }); P.total = P.chart.length; });
    var venue = o.song != null ? KG.venueOf(o.song) : Math.min(KG.save.venue, 7), diff = players[0].diff;
    g = G.cur = {
      o: o, song: song, built: built, players: players, band: band, speed: speed, spb: built.spb * k,
      rock: 0.6, nofail: o.nofail == null ? KG.save.nofail : o.nofail, rival: band ? null : song.duel || null, rivalScore: 0, venue: venue, done: false, tv: -9, energy: 0.5, rec: [], recDown: [],
      len: built.beats * built.spb * k, judgeT: 0, turn: "you", free: !!o.free, fogT: 4, sync: false, bandPower: false, bpCount: 0, bpAt: -99, pausedBy: null,
      anySmash: !o.free && players.some(function (P) { return P.smash; })
    };
    alias(g);
    if (g.rival) {
      // each of the rival's turns is worth what the player's next turn could score at an ordinary multiplier
      var f = g.nofail ? 1.0 : [1.5, 2.0, 2.6, 3.2][diff], secs = built.sections, chart = players[0].chart;
      g.rsecs = [];
      secs.forEach(function (s, i) {
        if (s.turn !== "rival") return;
        var nx = secs[i + 1], cnt = nx ? chart.filter(function (c) { return c.sec === i + 1; }).length : 0;
        g.rsecs.push({ t0: s.b0 * g.spb, t1: s.b1 * g.spb, pts: cnt * 50 * f });
      });
    }
    hudCache = {};
    KG.bg($("venueBg"), "sprites/venue-0" + (venue + 1));
    St.setVenue(venue);
    var sm = players.map(function (P) { return P.smash; });
    St.setBand(band ? { players: players.map(function (P) { return P.ch.id; }), smash: sm } : { player: players[0].ch.id, rival: g.rival, smash: sm }); St.anim("Play");
    St.setViews(players.length);
    players.forEach(function (P, i) { St.setHighway(P.lanes, KG.save.skin, !!P.ch.keys, i, P.smash); });
    $("hud").classList.toggle("smash", !band && players[0].smash && !o.free);
    $("hud").classList.toggle("band", band); document.body.classList.toggle("bandmode", band);
    St.resize();
    A.init();
    A.startSong(built, {
      players: players.map(function (P) { return { part: P.part, preset: P.ch.id === "karah" ? A.BASSES[KG.save.bass] : A.SOUNDS[P.ch.id] }; }),
      rivalPreset: g.rival ? A.SOUNDS[g.rival] : null, speed: speed, mute: (o.free || o.jam) ? { lead: true, bass: !!o.free } : null
    });
    G.on = true; G.paused = false;
    buildHud();
    KG.UI.show("play");
    layoutPads();
    if (G.onStart) G.onStart(g);
  };
  var PENT = [0, 3, 5, 7, 10];
  function jamPitch(lane) { return 40 + PENT[lane]; }
  KG.JAMSTYLES = [{ name: "Rock Beat", st: "rock", bpm: 104 }, { name: "Funky Beat", st: "funk", bpm: 98 }, { name: "Disco Beat", st: "disco", bpm: 118 }, { name: "Country Beat", st: "country", bpm: 112 }, { name: "Heavy Beat", st: "heavy", bpm: 124 }];

  function buildHud() {
    var P0 = g.players[0], names = G.laneNames(P0.lanes), pads = $("pads"); pads.innerHTML = "";
    $("bandHud").innerHTML = "";
    $("hudTitle").textContent = g.song.t;
    $("hud").classList.toggle("bass", P0.part === "bass" && !g.band);
    $("hud").classList.toggle("duel", !!g.rival);
    $("hud").classList.toggle("free", g.free);
    $("turn").className = g.free ? "you on" : ""; $("judge").textContent = "";
    if (g.free) $("turn").textContent = "Play anything! Pause to finish and save."; $("spHint").classList.remove("on");
    $("hudNofail").style.display = g.nofail && !g.free ? "" : "none";
    $("hudSpeed").style.display = g.speed < 1 ? "" : "none"; $("hudSpeed").textContent = "Practice " + Math.round(g.speed * 100) + "%";
    if (g.band) return buildBandHud();
    for (var i = 0; i < P0.lanes; i++) {
      var p = KG.el("button", "pad"); p.dataset.lane = i; p.style.setProperty("--c", P0.cols[i]);
      p.innerHTML = '<span class="k kb">' + names.kb[i] + '</span><span class="k gp">' + names.pad[i] + "</span>";
      p.tabIndex = -1; pads.appendChild(p);
    }
    $("hudFace").innerHTML = KG.imgHTML("sprites/face-" + P0.ch.id, "", P0.ch.name);
    if (g.rival) $("rivalFace").innerHTML = KG.imgHTML("sprites/face-" + g.rival, "", "");
  }
  // Band Mode: a small panel over every highway (face, name, score, multiplier, streak, Star Power) and the lane labels
  function buildBandHud() {
    var box = $("bandHud");
    g.players.forEach(function (P, i) {
      var e = KG.el("div", "bp"), labels = G.devLanes(P.dev, P.lanes), h = "";
      e.style.setProperty("--c", P.color);
      for (var l = 0; l < P.lanes; l++) h += '<button class="pad" tabindex="-1" data-p="' + i + '" data-lane="' + l + '" style="--c:' + P.cols[l] + '">' + (labels[l] ? '<span class="k">' + labels[l] + "</span>" : "") + "</button>";
      e.innerHTML = '<div class="bh"><span class="f">' + KG.imgHTML("sprites/face-" + P.ch.id, "", "") + '</span><div class="s"><b class="nm"></b><i class="sc">0</i></div><span class="mx">x1</span></div>' +
        '<button class="sb" tabindex="-1" data-p="' + i + '"><span class="bar"><i></i></span><em>' + G.devStar(P.dev) + '</em></button><div class="st"></div><div class="jd"></div><div class="wt"></div><div class="pads">' + h + "</div>";
      e.querySelector(".nm").textContent = "P" + (i + 1) + " " + P.name;
      if (P.dev.type === "touch") e.classList.add("touch");
      if (P.smash) e.classList.add("smash");
      box.appendChild(e);
      P.el = { root: e, sc: e.querySelector(".sc"), m: e.querySelector(".mx"), st: e.querySelector(".st"), jd: e.querySelector(".jd"), wt: e.querySelector(".wt"), sp: e.querySelector(".sb i"), sb: e.querySelector(".sb"), pads: e.querySelector(".pads") };
      P.hud = {};
    });
    $("bandTag").textContent = ""; $("bandTag").className = "";
  }
  function layoutPads() {
    if (!St.ok || !g) return;
    var Hh = window.innerHeight;
    if (g.band) {
      g.players.forEach(function (P, i) {
        var v = St.viewRect(i), r = St.padRect(i), e = P.el.root, u = KG.clamp(v.width / 300, 0.74, 1.15);
        e.style.setProperty("--ty", Math.round(St.farY(i) - v.top) + "px");
        e.style.left = v.left + "px"; e.style.top = v.top + "px"; e.style.width = v.width + "px"; e.style.height = v.height + "px"; e.style.fontSize = (14 * u).toFixed(1) + "px";
        var top = Math.max(v.top + 20, r.y - Math.min(90, v.height * 0.2));
        P.el.pads.style.left = (r.left - v.left) + "px"; P.el.pads.style.width = r.width + "px"; P.el.pads.style.top = (top - v.top) + "px"; P.el.pads.style.height = (v.top + v.height - top) + "px";
        P.el.jd.style.top = (r.y - v.top - Math.min(70, v.height * 0.26)) + "px";
      });
      St.layoutBand();
      return;
    }
    var r = St.padRect(), pads = $("pads");
    var top = Math.max(r.top + 20, r.y - Math.min(120, Hh * 0.18));
    pads.style.left = r.left + "px"; pads.style.width = r.width + "px"; pads.style.top = top + "px"; pads.style.height = (Hh - top) + "px";
    $("judge").style.top = (r.y - 110) + "px";
    St.layoutBand();
    var sp = $("spBtn"), portrait = Hh > window.innerWidth * 1.05;
    sp.style.top = portrait ? (top - sp.offsetHeight - 10) + "px" : ""; sp.style.bottom = portrait ? "auto" : "";
  }
  G.layout = layoutPads;

  // ---------------------------------------------------------------- input from the players
  // at: the song time the press really happened (a phone bass gives one; keys and controllers use the frame's time)
  // pi: which player (0 when there is only one)
  G.press = function (l, at, pi) {
    var P = g ? g.players[pi || 0] : null;
    if (!P) return;
    if (l >= P.lanes || P.pressed[l]) return;
    P.pressed[l] = true;
    if (!G.on || G.paused || g.done || P.away || P.out) return;
    var tv = at != null ? at : g.tv;
    if (g.free) {
      var v = A.free(jamPitch(l), A.BASSES[KG.save.bass], 2.5); P.hold[l] = { v: v, free: true, b: tv / g.spb };
      St.spark(l); return;
    }
    var win = P.D.win, ch = P.chart, found = null;
    for (var i = P.first; i < ch.length; i++) {
      var n = ch[i];
      if (n.t > tv + win) break;
      if (!n.hit && !n.missed && n.lane === l && Math.abs(n.t - tv) <= win) { found = n; break; }
    }
    if (found) hitNote(P, found, tv - found.t);
    else if (g.turn !== "rival") { A.sfx("clunk"); if (P.diff >= 2 && P.streak > 0) { P.streak = 0; P.groove = 0; } }
  };
  G.release = function (l, pi) {
    var P = g ? g.players[pi || 0] : null;
    if (!P) return;
    P.pressed[l] = false;
    var h = P.hold[l]; if (!h) return;
    P.hold[l] = null;
    if (h.free) { A.cut(h.v); if (g.free) { var d = g.tv / g.spb - h.b; g.rec.push([h.b, l, d]); } return; }
    h.n.holding = false;
    if (g.tv < h.until - 0.12) A.cut(h.v);
  };
  G.releaseAll = function (pi) { if (!g) return; g.players.forEach(function (P, i) { if (pi == null || pi === i) for (var l = 0; l < 5; l++) if (P.pressed[l] || P.hold[l]) G.release(l, i); }); };
  // the song time right now (not the last frame's)
  G.now = function () { return A.songTime() - A.latency() - KG.save.calib / 1000; };
  G.star = function (pi) {
    var P = g ? g.players[pi || 0] : null;
    if (!G.on || G.paused || !P || g.free || P.away || P.out) return;
    // the Smash Guitar's Star Power is always on: its button sets off the show again (at most every few seconds)
    if (P.smash) { if (g.tv < 0 || g.tv - P.spAt < 4) return; }
    else if (P.sp || P.spFill < 0.5) return;
    P.sp = true; P.spAt = g.tv; P.stars++; A.sfx("star"); A.sfx("cheer", 1); if (G.onStar) G.onStar(g, P.i);
    St.show(P.ch.fx, 4); if (P.smash) St.show("tex/fx-smash", 3); if (KG.save.fx.confetti) St.show("tex/fx-confetti", 3);
    if (!g.band) { $("spHint").classList.remove("on"); banner(P.smash ? "MEGA SMASH!" : "STAR POWER!", P.smash ? "sm" : "sp"); return; }
    // Band Mode: Star Power brings back anybody who dropped out, and two close together make Band Power
    var saved = [];
    g.players.forEach(function (Q) { if (Q.out) { comeBack(Q, true); saved.push(Q.name); P.saves++; } });
    var together = g.players.filter(function (Q) { return Q !== P && Q.sp && !Q.out && !Q.away && (Q.smash || g.tv - Q.spAt <= BP_WINDOW); }).length > 0;
    if (together && !g.bandPower) {
      g.bandPower = true; g.bpCount++; g.bpAt = g.tv; g.rock = Math.min(1, g.rock + 0.25);
      g.players.forEach(function (Q) { St.show(Q.ch.fx, 2); });
      A.sfx("win"); banner("BAND POWER!", "bp"); if (G.onBandPower) G.onBandPower(g);
    } else if (!g.bandPower) banner(saved.length ? P.name + " saves " + saved.join(" and ") + "!" : P.name + (P.smash ? ": MEGA SMASH!" : ": STAR POWER!"), P.smash ? "sm" : "sp");
  };
  G.whammy = function (v, pi) { var P = g ? g.players[pi || 0] : null; if (P) P.whammy = v; };
  // Band Mode: a player's controller went away (a phone fell asleep, a controller was unplugged) or came back.
  // The song goes on: the band plays that part and nothing counts against anybody until the controller is back.
  G.setAway = function (pi, away) {
    var P = g ? g.players[pi] : null; if (!P || P.away === !!away) return;
    P.away = !!away; G.releaseAll(pi);
    A.setPlayer(pi, P.away, P.out && !P.away);
    if (P.el) { P.el.root.classList.toggle("away", P.away); P.el.wt.textContent = P.away ? "Waiting for " + P.name + (P.dev.type === "ph" ? "'s phone" : "'s controller") + "... the band covers for you" : ""; }
    if (!P.away) banner(P.name + " is back!", "mult");
    if (P.away && G.on && !G.paused && g.players.every(function (Q) { return Q.away; })) G.pause();      // nobody left to play: wait
  };
  function comeBack(P, saved) {
    P.out = false; P.nerve = 0.5; A.setPlayer(P.i, P.away, false);
    if (P.el) { P.el.root.classList.remove("out"); P.el.wt.textContent = ""; }
    if (!saved) banner(P.name + " is back in!", "mult");
  }
  function dropOut(P) {
    P.out = true; P.outUntil = g.tv + OUT_BEATS * g.spb; P.streak = 0; P.groove = 0; P.mult = 1; P.sp = false; G.releaseAll(P.i); A.setPlayer(P.i, false, true);
    if (P.el) { P.el.root.classList.add("out"); P.el.wt.textContent = "Taking a breather... a band-mate's Star Power brings you back!"; }
    A.sfx("boo");
  }

  // how many times a note's points count for this player right now
  function times(P) { return (P.mult + (g.sync ? 1 : 0)) * (g.bandPower ? (P.sp ? 3 : 2) : (P.sp ? 2 : 1)); }
  function hitNote(P, n, d) {
    var N = g.players.length;
    n.hit = true; P.hits++; P.streak++; if (P.streak > P.best) P.best = P.streak;
    var perfect = Math.abs(d) < 0.05, old = P.mult;
    if (perfect) P.perfect++; P.sumAbs += Math.abs(d); P.off += d;
    if (P.part === "bass" && P.streak >= 30) P.groove = Math.min(1, P.groove + (perfect ? 0.07 : 0.035));
    P.mult = multOf(P);
    if (P.mult > old) { A.sfx("mult"); if (!g.band) banner("x" + P.mult + (P.mult > 4 ? " GROOVE!" : ""), "mult"); }
    P.score += (50 + (perfect ? 10 : 0) + (n.slap ? 15 : 0)) * times(P);
    g.rock = Math.min(1, g.rock + [0.035, 0.028, 0.022, 0.02][P.diff] / N);
    P.nerve = Math.min(1, P.nerve + [0.035, 0.028, 0.022, 0.02][P.diff]);
    var pn = g.built.parts[P.part][n.pi], v = A.hit(pn, n.dur, n.twin, P.i);
    if (n.dur > 0) { n.holding = true; P.hold[n.lane] = { n: n, v: v, until: n.t + n.dur }; }
    St.spark(n.lane, perfect, P.i); St.strum(P.i); if (G.onHit) G.onHit(n.lane, g, P.i);
    judge(P, perfect ? "Perfect!" : Math.abs(d) < 0.09 ? "Great!" : d < 0 ? "Early" : "Late", perfect ? "p" : "g");
    if (n.star && n.starEnd && !P.phraseBad[n.star]) {
      P.spFill = Math.min(1, P.spFill + 0.25); A.sfx("phrase");
      if (P.spFill >= 0.5 && !P.sp && !g.band) $("spHint").classList.add("on");
    }
    if (P.streak === 25 || P.streak === 50 || P.streak === 100) { banner((g.band ? P.name + ": " : "") + P.streak + " in a row!", "mult"); A.sfx("cheer", 0.6); }
  }
  function multOf(P) {
    var m = Math.min(4, 1 + Math.floor(P.streak / 10));
    if (P.part === "bass" && P.streak >= 30) m = 4 + (P.groove >= 0.5 ? 1 : 0) + (P.groove >= 1 ? 1 : 0);
    return m;
  }
  function judged() { var n = 0; g.players.forEach(function (P) { n += P.hits + P.misses; }); return n; }
  function missNote(P, n) {
    var N = g.players.length;
    n.missed = true; P.misses++; P.streak = 0; P.groove = 0; P.mult = 1;
    var early = judged() < 10 * N ? 0.3 : 1;
    if (n.star) P.phraseBad[n.star] = true;
    // Band Mode: the crowd meter is everybody's, so one player's miss costs the band less than it would alone
    g.rock = Math.max(0, g.rock - [0.03, 0.04, 0.05, 0.06][P.diff] * early / N * (g.band && N > 1 ? 0.7 : 1));
    P.nerve = Math.max(0, P.nerve - [0.03, 0.04, 0.05, 0.06][P.diff] * (P.hits + P.misses < 10 ? 0.3 : 1));
    A.miss(P.i); judge(P, "Miss", "m"); St.miss(P.i); if (G.onMiss) G.onMiss(n.lane, g, P.i);
    if (g.band && N > 1 && !g.nofail && P.nerve <= 0 && P.hits + P.misses > 8 && !P.out) dropOut(P);
  }
  var judgeEl, judgeTimer = 0;
  function judge(P, txt, cls) {
    if (g.band) { var e = P.el.jd; e.textContent = txt; e.className = "jd " + cls + " show"; P.judgeT = 0.45; return; }
    judgeEl = judgeEl || $("judge"); judgeEl.textContent = txt; judgeEl.className = cls + " show"; judgeTimer = 0.45;
  }
  function banner(txt, cls) {
    var b = $("banner"); b.textContent = txt; b.className = ""; void b.offsetWidth; b.className = cls + " go";
  }

  // ---------------------------------------------------------------- every frame
  G.frame = function (dt) {
    if (!G.on || !g) return;
    if (G.paused) { St.frame(0, frameState()); return; }
    A.tick();
    var tv = g.tv = G.now(), i, n, pi, N = g.players.length, anySp = false;
    for (pi = 0; pi < N; pi++) {
      var P = g.players[pi], ch = P.chart;
      // misses (a phone bass with a "phone delay" gets that much longer before a note counts as missed)
      var late = P.D.win + (G.grace ? G.grace(pi) : 0);
      for (i = P.missFrom; i < ch.length; i++) {
        n = ch[i];
        if (n.t > tv - late) break;
        if (!n.hit && !n.missed) {
          // a note that went by while its player was away or sitting out is nobody's fault: it does not count at all
          if (P.away || P.out) { n.missed = true; n.gone = true; P.total--; } else missNote(P, n);
        }
        if (i === P.missFrom) P.missFrom++;
      }
      while (P.first < ch.length && (ch[P.first].hit || ch[P.first].missed) && ch[P.first].t + ch[P.first].dur < tv - 0.5) P.first++;
      // held notes
      var wob = Math.abs(P.whammy) > 0.25 || P.shift || (!g.band && G.shift);
      for (i = 0; i < P.lanes; i++) {
        var h = P.hold[i]; if (!h || h.free) continue;
        if (tv >= h.until) { h.n.holding = false; P.hold[i] = null; continue; }
        P.score += 25 * times(P) * dt / g.spb;
        if (wob) { A.bend(h.v, Math.sin(tv * 40) * 35); P.spFill = Math.min(1, P.spFill + dt * 0.03); P.score += 10 * dt; }
        else A.bend(h.v, 0);
      }
      if (P.smash && !g.free) {
        // Smash Mode: Star Power that never runs out. It comes on with the first beat and stays on.
        P.spFill = 1;
        if (!P.sp && tv >= 0 && !P.away && !P.out) {
          P.sp = true; if (P.spAt < -90) { P.spAt = tv - 2; A.sfx("star"); St.show("tex/fx-smash", 3); banner((g.band ? P.name + ": " : "") + "UNLIMITED STAR POWER!", "sm"); }
        }
        if (P.sp && Math.random() < dt * 0.5 / N) St.show(Math.random() < 0.5 ? "tex/fx-smash" : P.ch.fx, 1);
      } else if (P.sp) { P.spFill -= dt / (g.spb * 32); if (P.spFill <= 0) { P.spFill = 0; P.sp = false; } else if (Math.random() < dt * 1.5 / N) St.show(P.ch.fx, 1); }
      if (P.sp) anySp = true;
      if (P.out && tv >= P.outUntil) comeBack(P);
      if (P.judgeT > 0) { P.judgeT -= dt; if (P.judgeT <= 0) P.el.jd.className = "jd"; }
    }
    if (g.band) {
      var act = 0, held = 0, live = 0, outs = 0;
      for (pi = 0; pi < N; pi++) { var Q = g.players[pi]; if (Q.sp) live++; if (Q.out) outs++; if (Q.away || Q.out) continue; act++; if (Q.streak >= SYNC_STREAK) held++; }
      var sync = N > 1 && act > 1 && held === act;
      if (sync && !g.sync) { banner("IN SYNC! Everybody +1", "mult"); A.sfx("mult"); }
      g.sync = sync;
      // (with a Smash Guitar in the band Star Power never ends, so there Band Power lasts as long as one full Star Power)
      if (g.bandPower && (live < 2 || (g.anySmash && tv - g.bpAt > 32 * g.spb))) g.bandPower = false;
      if (outs && !g.nofail) g.rock = Math.max(0, g.rock - dt * 0.012 * outs);         // the crowd misses the ones who are sitting out
    }
    if (KG.save.fx.fog) { g.fogT -= dt; if (g.fogT < 0) { g.fogT = 5 + Math.random() * 4; St.fog(); } }
    // whose turn (duels)
    if (g.rival) {
      var beat = tv / g.spb, secs = g.built.sections, turn = "you";
      for (i = 0; i < secs.length; i++) if (beat >= secs[i].b0 - 0.5 && beat < secs[i].b1 - 0.5) { turn = secs[i].turn; break; }
      if (turn !== g.turn && tv > -1) {
        g.turn = turn;
        var te = $("turn");
        if (turn === "rival") { te.textContent = KG.RIVAL_SAY[g.rival] + " plays... listen!"; te.className = "rival on"; }
        else if (turn === "you") { te.textContent = "Your turn! Play it back!"; te.className = "you on"; }
        else te.className = "";
      }
      var rs = 0; g.rsecs.forEach(function (s) { rs += s.pts * KG.clamp((tv - s.t0) / (s.t1 - s.t0), 0, 1); }); g.rivalScore = rs;
    }
    g.anySp = anySp;
    g.energy = KG.lerp(g.energy, anySp ? 1 : g.rock, Math.min(1, dt * 3));
    if (judgeTimer > 0) { judgeTimer -= dt; if (judgeTimer <= 0 && judgeEl) judgeEl.className = ""; }
    // the end, one way or the other
    if (!g.done) {
      if (g.rock <= 0 && !g.nofail && !g.rival && !g.free && judged() > 8 * N) return finish("fail");
      if (tv > g.len + 1.0) return finish("end");
    }
    if (g.band) drawBandHud(tv); else drawHud(tv);
    St.frame(dt, frameState());
  };
  var fs = { views: [], streaks: [] };
  function frameState() {
    var N = g.players.length, P0 = g.players[0];
    fs.views.length = N; fs.streaks.length = N;
    for (var i = 0; i < N; i++) {
      var P = g.players[i], v = fs.views[i] || (fs.views[i] = {});
      v.chart = P.chart; v.first = P.first; v.look = P.D.look; v.pressed = P.pressed; v.sp = P.sp || g.bandPower; v.dim = P.away || P.out; v.max = N > 2 ? 36 : 56;
      fs.streaks[i] = P.streak;
    }
    fs.tv = g.tv; fs.chart = P0.chart; fs.first = P0.first; fs.look = P0.D.look; fs.pressed = P0.pressed; fs.sp = g.band ? !!g.anySp : P0.sp; fs.energy = g.energy; fs.beat = g.tv / g.spb; fs.spb = g.spb; fs.turn = g.turn; fs.streak = P0.streak;
    fs.bandPower = g.bandPower;
    return fs;
  }
  function drawHud(tv) {
    var P = g.players[0];
    setText("hudScore", KG.fmt(P.score));
    setText("hudMult", "x" + P.mult * (P.sp ? 2 : 1));
    setText("hudStreak", P.streak >= 5 ? P.streak + " in a row" : "");
    setW("rockFill", g.rock); setW("spFill", P.spFill); setW("grooveFill", P.streak >= 30 ? 0.3 + P.groove * 0.7 : Math.min(1, P.streak / 30) * 0.3);
    setW("progFill", KG.clamp(tv / g.len, 0, 1));
    var cls = g.rock < 0.25 ? "low" : g.rock > 0.75 ? "high" : "";
    if (hudCache.rockCls !== cls) { hudCache.rockCls = cls; $("rock").className = "meter " + cls; }
    var spc = P.sp ? "on" : P.spFill >= 0.5 ? "ready" : "";
    if (hudCache.spCls !== spc) { hudCache.spCls = spc; $("spMeter").className = "meter " + spc; $("spBtn").className = spc; }
    if (g.rival) {
      setText("duelYou", KG.fmt(P.score)); setText("duelRival", KG.fmt(g.rivalScore));
      var tot = Math.max(1, P.score + g.rivalScore); setW("duelBar", P.score / tot);
    }
    countIn(tv);
    if (G.onHud) G.onHud(g);
  }
  function countIn(tv) {
    if (tv < 0) { var c = Math.ceil(-tv / g.spb); setText("count", c <= 4 && c > 0 ? String(c) : "Get ready!"); if (!hudCache.cnt) { hudCache.cnt = 1; $("count").className = "on"; } }
    else if (hudCache.cnt) { hudCache.cnt = 0; $("count").className = ""; }
  }
  G.bandScore = function () { var s = 0; if (g) g.players.forEach(function (P) { s += P.score; }); return s; };
  function drawBandHud(tv) {
    var ready = 0, i;
    for (i = 0; i < g.players.length; i++) {
      var P = g.players[i], e = P.el, c = P.hud, v;
      v = KG.fmt(P.score); if (c.sc !== v) { c.sc = v; e.sc.textContent = v; }
      v = "x" + times(P); if (c.m !== v) { c.m = v; e.m.textContent = v; }
      v = P.streak >= 5 ? P.streak + " in a row" : ""; if (c.st !== v) { c.st = v; e.st.textContent = v; }
      v = Math.round(P.spFill * 50) * 2; if (c.sp !== v) { c.sp = v; e.sp.style.width = v + "%"; }
      v = P.sp ? "on" : P.spFill >= 0.5 ? "ready" : ""; if (c.spc !== v) { c.spc = v; e.sb.className = "sb " + v; }
      v = !P.out && !P.away && !g.nofail && P.nerve < 0.25 && g.players.length > 1; if (c.low !== v) { c.low = v; e.root.classList.toggle("low", v); }
      if (P.spFill >= 0.5 && !P.sp && !P.away && !P.out) ready++;
    }
    setText("bandScore", KG.fmt(G.bandScore()));
    setW("bandRock", g.rock); setW("progFill", KG.clamp(tv / g.len, 0, 1));
    var cls = g.rock < 0.25 && !g.nofail ? "low" : g.rock > 0.75 ? "high" : "";
    if (hudCache.rockCls !== cls) { hudCache.rockCls = cls; $("bandCrowd").className = "meter " + cls; }
    var tag = g.bandPower ? "BAND POWER! x3" : g.sync ? "IN SYNC +1" : ready >= 2 ? "Fire Star Power together!" : "", tc = g.bandPower ? "bp" : g.sync ? "sync" : ready >= 2 ? "hint" : "";
    if (hudCache.tag !== tag) { hudCache.tag = tag; $("bandTag").textContent = tag; $("bandTag").className = tc; $("hud").classList.toggle("bpower", g.bandPower); }
    countIn(tv);
    if (G.onHud) G.onHud(g);
  }

  function starsFor(pct) { return pct >= 0.95 ? 5 : pct >= 0.85 ? 4 : pct >= 0.7 ? 3 : pct >= 0.5 ? 2 : 1; }
  function finish(why) {
    g.done = true; G.on = false;
    g.players.forEach(function (P) { for (var i = 0; i < 5; i++) { if (P.hold[i]) A.cut(P.hold[i].v); P.hold[i] = null; } });
    if (G.onEnd) G.onEnd(g);
    if (g.band) return finishBand(why);
    var P0 = g.players[0];
    var o = g.o, res = { why: why, song: g.song, score: Math.round(P0.score), hits: P0.hits, total: P0.total, best: P0.best, diff: P0.diff, mode: o.mode, o: o, rival: g.rival, rivalScore: Math.round(g.rivalScore), stars: 0, picks: 0, gold: false, ch: P0.ch, smash: P0.smash && !g.free };
    if (g.free) {
      // the jam room: keep what was played as a new level
      var notes = g.rec.map(function (n) { return [Math.round(n[0] * 4) / 4, n[1], Math.round(n[2] * 4) / 4]; }).filter(function (n) { return n[0] >= 0 && n[0] < g.built.beats - 4; });
      notes.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      res.jamNotes = notes; res.jamSt = o.free.st;
      A.stopSong(); St.anim("Cheer"); KG.UI.results(res); return;
    }
    res.pct = P0.total ? P0.hits / P0.total : 0;
    var pct = res.pct;
    if (why === "fail") { A.fade(0.0001, 0.25); setTimeout(function () { A.stopSong(); A.sfx("lose"); }, 400); St.anim("Sad"); }
    else {
      res.won = !g.rival || P0.score >= g.rivalScore;
      if (res.won) {
        res.stars = starsFor(pct);
        res.gold = P0.total > 0 && P0.hits === P0.total;
        A.sfx("cheer", 1.2); St.anim("Cheer"); St.show(P0.ch.fx, 3);
      } else { A.sfx("lose"); St.anim("Sad", true); }
      A.stopSong();
    }
    if (res.stars && g.speed >= 1 && o.song != null) {
      var first = !KG.bestOf(o.song).stars;
      res.first = first;
      res.picks = Math.round(res.stars * 8 * [1, 1.5, 2, 3][P0.diff] * (g.nofail ? 0.5 : 1)) + (res.gold ? 20 : 0) + (first ? 15 : 0);
      var b = KG.save.best[o.song] = KG.save.best[o.song] || {}, old = b[P0.diff] || { stars: 0, score: 0, gold: false };
      // a score made with the Smash Guitar (Star Power all song long) is kept as a "Smash score" of its own (sm): it never
      // replaces the ordinary best score. Stars and gold go by notes hit, which the guitar does not change, so they count.
      var sm = P0.smash;
      res.newBest = sm ? res.score > (old.sm || 0) : res.score > old.score;
      b[P0.diff] = { stars: Math.max(old.stars, res.stars), score: sm ? old.score : Math.max(old.score, res.score), gold: old.gold || res.gold };
      if (sm || old.sm) b[P0.diff].sm = Math.max(old.sm || 0, sm ? res.score : 0);
      KG.save.picks += res.picks; KG.save.fans += Math.round(res.score / (sm ? 80 : 40));
      KG.store();
    } else if (res.stars && o.jam) { res.picks = 5; KG.save.picks += 5; KG.store(); }
    res.practice = g.speed < 1;
    setTimeout(function () { KG.UI.results(res); }, why === "fail" ? 900 : 1500);
  }
  // Band Mode: one result for the band, one line for every player, and a fun award each.
  // Band stars are kept in their own list (save.bandBest): they never count as solo stars, so they open nothing on the tour.
  function finishBand(why) {
    var o = g.o, N = g.players.length, sum = 0, cnt = 0, allHit = true, dsum = 0;
    var res = { band: true, why: why, song: g.song, o: o, mode: "band", score: Math.round(G.bandScore()), stars: 0, picks: 0, gold: false, n: N, bandPower: g.bpCount, nofail: g.nofail, practice: g.speed < 1, smash: g.anySmash };
    res.players = g.players.map(function (P) {
      var pct = P.total > 0 ? P.hits / P.total : 0;
      if (P.total > 0) { sum += pct; cnt++; if (P.hits < P.total) allHit = false; }
      dsum += [1, 1.5, 2, 3][P.diff];
      return { i: P.i, id: P.ch.id, name: P.name, color: P.color, inst: P.ch.inst, part: P.part, diff: P.diff, score: Math.round(P.score), hits: P.hits, total: P.total, pct: pct, best: P.best, perfect: P.perfect, avg: P.hits ? P.sumAbs / P.hits : 9, stars: P.stars, saves: P.saves, dev: P.dev.type, smash: P.smash };
    });
    res.pct = cnt ? sum / cnt : 0;
    giveAwards(res.players);
    if (why === "fail") { A.fade(0.0001, 0.25); setTimeout(function () { A.stopSong(); A.sfx("lose"); }, 400); St.anim("Sad"); }
    else {
      res.stars = starsFor(res.pct); res.gold = cnt > 0 && allHit;
      A.sfx("cheer", 1.2); St.anim("Cheer"); g.players.forEach(function (P) { St.show(P.ch.fx, 1); });
      A.stopSong();
    }
    if (res.stars && g.speed >= 1 && o.song != null) {
      var bb = KG.save.bandBest, old = bb[o.song] || { stars: 0, score: 0, gold: false, n: 0 };
      var sm = g.anySmash;          // as alone: a band score made with a Smash Guitar is kept apart (sm)
      res.first = !old.stars; res.newBest = sm ? res.score > (old.sm || 0) : res.score > old.score;
      res.picks = Math.round(res.stars * 8 * (dsum / N) * (g.nofail ? 0.5 : 1)) + (res.gold ? 20 : 0) + (res.first ? 15 : 0) + (N - 1) * 3;
      bb[o.song] = { stars: Math.max(old.stars, res.stars), score: sm ? old.score : Math.max(old.score, res.score), gold: old.gold || res.gold, n: Math.max(old.n || 0, N) };
      if (sm || old.sm) bb[o.song].sm = Math.max(old.sm || 0, sm ? res.score : 0);
      KG.save.picks += res.picks; KG.save.fans += Math.round(res.score / (sm ? 80 : 40) / N);
      KG.store();
    }
    setTimeout(function () { KG.UI.results(res); }, why === "fail" ? 900 : 1500);
  }
  function giveAwards(list) {
    var left = list.slice(), given = {};
    function best(fn, ok) { var b = null; left.forEach(function (p) { if (ok && !ok(p)) return; if (!b || fn(p) > fn(b)) b = p; }); return b; }
    function give(p, t) { if (!p) return; p.award = t; left.splice(left.indexOf(p), 1); given[t] = 1; }
    var hasHits = function (p) { return p.hits >= 5; };
    if (list.length > 1) {
      give(best(function (p) { return p.saves; }, function (p) { return p.saves > 0; }), "Band Saver");
      give(best(function (p) { return -p.avg; }, hasHits), "Tightest Timing");
      give(best(function (p) { return p.best; }, hasHits), "Longest Streak");
      give(best(function (p) { return p.pct; }, hasHits), "Sharpest Ears");
      give(best(function (p) { return p.stars; }, function (p) { return p.stars > 0; }), "Star Power Hero");
    }
    left.slice().forEach(function (p) {
      p.award = p.pct >= 0.95 ? "Note Perfect" : p.best >= 30 ? "On a Roll" : p.stars > 0 ? "Showstopper" : p.pct >= 0.5 ? "Solid Groove" : p.hits > 0 ? "Heart of the Band" : "Best Dancer";
    });
  }

  // by: which player paused (Band Mode shows the name)
  G.pause = function (by) {
    if (!G.on || G.paused || !g || g.done) return;
    G.paused = true; A.pause();
    g.pausedBy = by != null && g.players[by] ? by : null;
    G.releaseAll();
    KG.UI.show("pause", true);
  };
  G.resume = function () { if (!G.paused) return; G.paused = false; A.resume(); KG.UI.show("play"); };
  G.quit = function () { G.on = false; G.paused = false; if (g) g.done = true; A.resume(); A.stopSong(); };
  G.finishJam = function () { if (g && g.free && !g.done) { G.paused = false; A.resume(); finish("end"); } };
  // for the tests: let the band play the player's part perfectly (or badly). rate: one number, or one for every player.
  // G.autoStar: "all" (default) fires Star Power as soon as it is ready, "together" waits until two players are ready, "off" never.
  G.auto = function (rate) {
    G.autoRate = rate;
  };
  G.autoStep = function () {
    if (G.autoRate == null || !G.on || G.paused || !g || g.free) return;
    var tv = g.tv, ready = [];
    g.players.forEach(function (P, pi) {
      var ch = P.chart, rate = typeof G.autoRate === "number" ? G.autoRate : G.autoRate[pi];
      if (rate == null || P.away || P.out) return;
      for (var i = P.first; i < ch.length; i++) {
        var n = ch[i]; if (n.t > tv + 0.02) break;
        if (!n.hit && !n.missed && n.t <= tv + 0.02) {
          if (n.skip == null) n.skip = Math.random() > rate;
          if (!n.skip) { P.pressed[n.lane] = false; G.press(n.lane, null, pi); if (!n.dur) { (function (l) { setTimeout(function () { G.release(l, pi); }, 60); })(n.lane); } }
        }
      }
      for (i = 0; i < 5; i++) if (P.hold[i] && !P.hold[i].free && tv >= P.hold[i].until - 0.05) G.release(i, pi);
      if (P.smash ? tv - P.spAt > 12 : P.spFill >= 0.5 && !P.sp) ready.push(pi);
    });
    if (G.autoStar === "off") return;
    if (G.autoStar === "together" && g.players.length > 1) { if (ready.length >= 2) ready.forEach(function (pi) { G.star(pi); }); return; }
    ready.forEach(function (pi) { G.star(pi); });
  };
})();

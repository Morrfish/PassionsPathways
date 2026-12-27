// Playing a song: timing, hits and misses, score, groove, star power, duels, the jam room
(function () {
  "use strict";
  var KG = window.KG, A = KG.Audio, St = KG.Stage, $ = KG.$;
  var G = KG.Game = { on: false, paused: false };
  var g = null;                 // the song being played
  var pressed = [false, false, false, false, false], hold = [null, null, null, null, null];
  var hudCache = {};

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

  // ---------------------------------------------------------------- starting
  // o: { song (index) | jam (saved jam) | free (jam room set-up), mode: "tour"|"quick"|"jam", diff, speed, nofail }
  G.start = function (o) {
    var ch = KG.char(KG.save.char), diff = o.diff == null ? KG.save.diff : o.diff, D = KG.DIFFS[diff], song, built, chart, lanes = D.lanes, partName = ch.part;
    if (o.free || o.jam) {
      var j = o.free || o.jam;
      song = { id: 90 + j.st, t: o.free ? "Jam Room" : j.name, st: KG.JAMSTYLES[j.st].st, bpm: KG.JAMSTYLES[j.st].bpm, key: 4, mode: "min", A: "i i bVII i", B: "bVI bVII i i", C: "bVI bVII i i", form: "AABAABAB" };
      built = KG.Songs.build(song, {}); lanes = 5; partName = "bass";
      built.parts.bass = (o.jam ? j.notes : []).map(function (n) { return { b: n[0], d: Math.max(0.25, n[2]), p: jamPitch(n[1]), chart: true, lane: n[1] }; });
      chart = built.parts.bass.map(function (n, i) { return { t: n.b * built.spb, lane: n.lane, dur: n.d >= 0.75 ? n.d * built.spb : 0, pi: i, b: n.b, sec: 0 }; });
    } else {
      song = KG.Songs.LIST[o.song];
      built = KG.Songs.build(song, { strum: partName === "rhythm" });
      chart = KG.Songs.chart(built, partName, diff, lanes);
      built.parts[partName].forEach(function (n) { n.rv = false; });
      if (song.duel) built.sections.forEach(function (s) { if (s.turn === "rival") built.parts[partName].forEach(function (n) { if (n.b >= s.b0 - 0.001 && n.b < s.b1 - 0.001) n.rv = true; }); });
    }
    var speed = o.speed || 1, k = 1 / speed;
    chart.forEach(function (c) { c.t *= k; c.dur *= k; c.hit = c.missed = c.holding = false; });
    var venue = o.song != null ? KG.venueOf(o.song) : Math.min(KG.save.venue, 7);
    g = G.cur = {
      o: o, song: song, built: built, chart: chart, lanes: lanes, diff: diff, D: D, ch: ch, part: partName, speed: speed, spb: built.spb * k,
      first: 0, missFrom: 0, score: 0, streak: 0, best: 0, hits: 0, misses: 0, total: chart.length, mult: 1, groove: 0, rock: 0.6, sp: false, spFill: 0, phraseBad: {},
      nofail: o.nofail == null ? KG.save.nofail : o.nofail, rival: song.duel || null, rivalScore: 0, venue: venue, done: false, tv: -9, energy: 0.5, whammy: 0, rec: [], recDown: [],
      len: built.beats * built.spb * k, judgeT: 0, turn: "you", free: !!o.free, fogT: 4
    };
    if (g.rival) {
      // each of the rival's turns is worth what the player's next turn could score at an ordinary multiplier
      var f = g.nofail ? 1.0 : [1.5, 2.0, 2.6, 3.2][diff], secs = built.sections;
      g.rsecs = [];
      secs.forEach(function (s, i) {
        if (s.turn !== "rival") return;
        var nx = secs[i + 1], cnt = nx ? chart.filter(function (c) { return c.sec === i + 1; }).length : 0;
        g.rsecs.push({ t0: s.b0 * g.spb, t1: s.b1 * g.spb, pts: cnt * 50 * f });
      });
    }
    for (var i = 0; i < 5; i++) { pressed[i] = false; hold[i] = null; }
    hudCache = {};
    KG.bg($("venueBg"), "sprites/venue-0" + (venue + 1));
    St.setVenue(venue);
    St.setBand({ player: ch.id, rival: g.rival }); St.anim("Play");
    St.setHighway(lanes, KG.save.skin, !!ch.keys);
    St.resize();
    A.init();
    var preset = ch.id === "karah" ? A.BASSES[KG.save.bass] : A.SOUNDS[ch.id];
    A.startSong(built, { part: partName, preset: preset, rivalPreset: g.rival ? A.SOUNDS[g.rival] : null, speed: speed, mute: (o.free || o.jam) ? { lead: true, bass: !!o.free } : null });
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
    var names = G.laneNames(g.lanes), pads = $("pads"); pads.innerHTML = "";
    for (var i = 0; i < g.lanes; i++) {
      var p = KG.el("button", "pad"); p.dataset.lane = i; p.style.setProperty("--c", KG.LANE_COLORS[i]);
      p.innerHTML = '<span class="k kb">' + names.kb[i] + '</span><span class="k gp">' + names.pad[i] + "</span>";
      p.tabIndex = -1; pads.appendChild(p);
    }
    $("hudTitle").textContent = g.song.t;
    $("hudFace").innerHTML = KG.imgHTML("sprites/face-" + g.ch.id, "", g.ch.name);
    $("hud").classList.toggle("bass", g.part === "bass");
    $("hud").classList.toggle("duel", !!g.rival);
    $("hud").classList.toggle("free", g.free);
    if (g.rival) $("rivalFace").innerHTML = KG.imgHTML("sprites/face-" + g.rival, "", "");
    $("turn").className = g.free ? "you on" : ""; $("judge").textContent = "";
    if (g.free) $("turn").textContent = "Play anything! Pause to finish and save."; $("spHint").classList.remove("on");
    $("hudNofail").style.display = g.nofail && !g.free ? "" : "none";
    $("hudSpeed").style.display = g.speed < 1 ? "" : "none"; $("hudSpeed").textContent = "Practice " + Math.round(g.speed * 100) + "%";
  }
  function layoutPads() {
    if (!St.ok) return;
    var r = St.padRect(), pads = $("pads"), Hh = window.innerHeight;
    var top = Math.max(r.top + 20, r.y - Math.min(120, Hh * 0.18));
    pads.style.left = r.left + "px"; pads.style.width = r.width + "px"; pads.style.top = top + "px"; pads.style.height = (Hh - top) + "px";
    $("judge").style.top = (r.y - 110) + "px";
    St.layoutBand();
    var sp = $("spBtn"), portrait = Hh > window.innerWidth * 1.05;
    sp.style.top = portrait ? (top - sp.offsetHeight - 10) + "px" : ""; sp.style.bottom = portrait ? "auto" : "";
  }
  G.layout = layoutPads;

  // ---------------------------------------------------------------- input from the player
  // at: the song time the press really happened (a phone bass gives one; keys and controllers use the frame's time)
  G.press = function (l, at) {
    if (l >= (g ? g.lanes : 5) || pressed[l]) return;
    pressed[l] = true;
    if (!G.on || G.paused || !g || g.done) return;
    var tv = at != null ? at : g.tv;
    if (g.free) {
      var v = A.free(jamPitch(l), A.BASSES[KG.save.bass], 2.5); hold[l] = { v: v, free: true, b: tv / g.spb };
      St.spark(l); return;
    }
    var win = g.D.win, ch = g.chart, found = null;
    for (var i = g.first; i < ch.length; i++) {
      var n = ch[i];
      if (n.t > tv + win) break;
      if (!n.hit && !n.missed && n.lane === l && Math.abs(n.t - tv) <= win) { found = n; break; }
    }
    if (found) hitNote(found, tv - found.t);
    else if (g.turn !== "rival") { A.sfx("clunk"); if (g.diff >= 2 && g.streak > 0) { g.streak = 0; g.groove = 0; } }
  };
  G.release = function (l) {
    pressed[l] = false;
    var h = hold[l]; if (!h) return;
    hold[l] = null;
    if (h.free) { A.cut(h.v); if (g && g.free) { var d = g.tv / g.spb - h.b; g.rec.push([h.b, l, d]); } return; }
    h.n.holding = false;
    if (g && g.tv < h.until - 0.12) A.cut(h.v);
  };
  // the song time right now (not the last frame's)
  G.now = function () { return A.songTime() - A.latency() - KG.save.calib / 1000; };
  G.star = function () {
    if (!G.on || G.paused || !g || g.sp || g.spFill < 0.5 || g.free) return;
    g.sp = true; A.sfx("star"); A.sfx("cheer", 1); if (G.onStar) G.onStar(g);
    St.show(g.ch.fx, 4); if (KG.save.fx.confetti) St.show("tex/fx-confetti", 3);
    $("spHint").classList.remove("on"); banner("STAR POWER!", "sp");
  };
  G.whammy = function (v) { if (g) g.whammy = v; };

  function hitNote(n, d) {
    n.hit = true; g.hits++; g.streak++; if (g.streak > g.best) g.best = g.streak;
    var perfect = Math.abs(d) < 0.05, old = g.mult;
    if (g.part === "bass" && g.streak >= 30) g.groove = Math.min(1, g.groove + (perfect ? 0.07 : 0.035));
    g.mult = multOf();
    if (g.mult > old) { A.sfx("mult"); banner("x" + g.mult + (g.mult > 4 ? " GROOVE!" : ""), "mult"); }
    g.score += (50 + (perfect ? 10 : 0) + (n.slap ? 15 : 0)) * g.mult * (g.sp ? 2 : 1);
    g.rock = Math.min(1, g.rock + [0.035, 0.028, 0.022, 0.02][g.diff]);
    var pn = g.built.parts[g.part][n.pi], v = A.hit(pn, n.dur, n.twin);
    if (n.dur > 0) { n.holding = true; hold[n.lane] = { n: n, v: v, until: n.t + n.dur }; }
    St.spark(n.lane, perfect); St.strum(); if (G.onHit) G.onHit(n.lane, g);
    judge(perfect ? "Perfect!" : Math.abs(d) < 0.09 ? "Great!" : d < 0 ? "Early" : "Late", perfect ? "p" : "g");
    if (n.star && n.starEnd && !g.phraseBad[n.star]) {
      g.spFill = Math.min(1, g.spFill + 0.25); A.sfx("phrase");
      if (g.spFill >= 0.5 && !g.sp) $("spHint").classList.add("on");
    }
    if (g.streak === 25 || g.streak === 50 || g.streak === 100) { banner(g.streak + " in a row!", "mult"); A.sfx("cheer", 0.6); }
  }
  function multOf() {
    var m = Math.min(4, 1 + Math.floor(g.streak / 10));
    if (g.part === "bass" && g.streak >= 30) m = 4 + (g.groove >= 0.5 ? 1 : 0) + (g.groove >= 1 ? 1 : 0);
    return m;
  }
  function missNote(n) {
    n.missed = true; g.misses++; g.streak = 0; g.groove = 0; g.mult = 1;
    if (n.star) g.phraseBad[n.star] = true;
    g.rock = Math.max(0, g.rock - [0.03, 0.04, 0.05, 0.06][g.diff] * (g.hits + g.misses < 10 ? 0.3 : 1));
    A.miss(); judge("Miss", "m"); St.miss(); if (G.onMiss) G.onMiss(n.lane, g);
  }
  var judgeEl, judgeTimer = 0;
  function judge(txt, cls) { judgeEl = judgeEl || $("judge"); judgeEl.textContent = txt; judgeEl.className = cls + " show"; judgeTimer = 0.45; }
  function banner(txt, cls) {
    var b = $("banner"); b.textContent = txt; b.className = ""; void b.offsetWidth; b.className = cls + " go";
  }

  // ---------------------------------------------------------------- every frame
  G.frame = function (dt) {
    if (!G.on || !g) return;
    if (G.paused) { St.frame(0, frameState()); return; }
    A.tick();
    var tv = g.tv = G.now(), ch = g.chart, i, n;
    // misses (a phone bass with a "phone delay" gets that much longer before a note counts as missed)
    var late = g.D.win + (G.grace ? G.grace() : 0);
    for (i = g.missFrom; i < ch.length; i++) {
      n = ch[i];
      if (n.t > tv - late) break;
      if (!n.hit && !n.missed) missNote(n);
      if (i === g.missFrom) g.missFrom++;
    }
    while (g.first < ch.length && (ch[g.first].hit || ch[g.first].missed) && ch[g.first].t + ch[g.first].dur < tv - 0.5) g.first++;
    // held notes
    var wob = Math.abs(g.whammy) > 0.25 || G.shift;
    for (i = 0; i < g.lanes; i++) {
      var h = hold[i]; if (!h || h.free) continue;
      if (tv >= h.until) { h.n.holding = false; hold[i] = null; continue; }
      g.score += 25 * g.mult * (g.sp ? 2 : 1) * dt / g.spb;
      if (wob) { A.bend(h.v, Math.sin(tv * 40) * 35); g.spFill = Math.min(1, g.spFill + dt * 0.03); g.score += 10 * dt; }
      else A.bend(h.v, 0);
    }
    if (g.sp) { g.spFill -= dt / (g.spb * 32); if (g.spFill <= 0) { g.spFill = 0; g.sp = false; } else if (Math.random() < dt * 1.5) St.show(g.ch.fx, 1); }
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
    g.energy = KG.lerp(g.energy, g.sp ? 1 : g.rock, Math.min(1, dt * 3));
    if (judgeTimer > 0) { judgeTimer -= dt; if (judgeTimer <= 0 && judgeEl) judgeEl.className = ""; }
    // the end, one way or the other
    if (!g.done) {
      if (g.rock <= 0 && !g.nofail && !g.rival && !g.free && g.hits + g.misses > 8) return finish("fail");
      if (tv > g.len + 1.0) return finish("end");
    }
    drawHud(tv);
    St.frame(dt, frameState());
  };
  function frameState() {
    return { tv: g.tv, chart: g.chart, first: g.first, look: g.D.look, pressed: pressed, sp: g.sp, energy: g.energy, beat: g.tv / g.spb, spb: g.spb, turn: g.turn, streak: g.streak };
  }
  function drawHud(tv) {
    setText("hudScore", KG.fmt(g.score));
    setText("hudMult", "x" + g.mult * (g.sp ? 2 : 1));
    setText("hudStreak", g.streak >= 5 ? g.streak + " in a row" : "");
    setW("rockFill", g.rock); setW("spFill", g.spFill); setW("grooveFill", g.streak >= 30 ? 0.3 + g.groove * 0.7 : Math.min(1, g.streak / 30) * 0.3);
    setW("progFill", KG.clamp(tv / g.len, 0, 1));
    var cls = g.rock < 0.25 ? "low" : g.rock > 0.75 ? "high" : "";
    if (hudCache.rockCls !== cls) { hudCache.rockCls = cls; $("rock").className = "meter " + cls; }
    var spc = g.sp ? "on" : g.spFill >= 0.5 ? "ready" : "";
    if (hudCache.spCls !== spc) { hudCache.spCls = spc; $("spMeter").className = "meter " + spc; $("spBtn").className = spc; }
    if (g.rival) {
      setText("duelYou", KG.fmt(g.score)); setText("duelRival", KG.fmt(g.rivalScore));
      var tot = Math.max(1, g.score + g.rivalScore); setW("duelBar", g.score / tot);
    }
    if (tv < 0) { var c = Math.ceil(-tv / g.spb); setText("count", c <= 4 && c > 0 ? String(c) : "Get ready!"); if (!hudCache.cnt) { hudCache.cnt = 1; $("count").className = "on"; } }
    else if (hudCache.cnt) { hudCache.cnt = 0; $("count").className = ""; }
    if (G.onHud) G.onHud(g);
  }

  function finish(why) {
    g.done = true; G.on = false;
    for (var i = 0; i < 5; i++) { if (hold[i]) A.cut(hold[i].v); hold[i] = null; }
    if (G.onEnd) G.onEnd(g);
    var o = g.o, res = { why: why, song: g.song, score: Math.round(g.score), hits: g.hits, total: g.total, best: g.best, diff: g.diff, mode: o.mode, o: o, rival: g.rival, rivalScore: Math.round(g.rivalScore), stars: 0, picks: 0, gold: false, ch: g.ch };
    if (g.free) {
      // the jam room: keep what was played as a new level
      var notes = g.rec.map(function (n) { return [Math.round(n[0] * 4) / 4, n[1], Math.round(n[2] * 4) / 4]; }).filter(function (n) { return n[0] >= 0 && n[0] < g.built.beats - 4; });
      notes.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      res.jamNotes = notes; res.jamSt = o.free.st;
      A.stopSong(); St.anim("Cheer"); KG.UI.results(res); return;
    }
    res.pct = g.total ? g.hits / g.total : 0;
    var pct = res.pct;
    if (why === "fail") { A.fade(0.0001, 0.25); setTimeout(function () { A.stopSong(); A.sfx("lose"); }, 400); St.anim("Sad"); }
    else {
      res.won = !g.rival || g.score >= g.rivalScore;
      if (res.won) {
        res.stars = pct >= 0.95 ? 5 : pct >= 0.85 ? 4 : pct >= 0.7 ? 3 : pct >= 0.5 ? 2 : 1;
        res.gold = g.total > 0 && g.hits === g.total;
        A.sfx("cheer", 1.2); St.anim("Cheer"); St.show(g.ch.fx, 3);
      } else { A.sfx("lose"); St.anim("Sad", true); }
      A.stopSong();
    }
    if (res.stars && g.speed >= 1 && o.song != null) {
      var first = !KG.bestOf(o.song).stars;
      res.first = first;
      res.picks = Math.round(res.stars * 8 * [1, 1.5, 2, 3][g.diff] * (g.nofail ? 0.5 : 1)) + (res.gold ? 20 : 0) + (first ? 15 : 0);
      var b = KG.save.best[o.song] = KG.save.best[o.song] || {}, old = b[g.diff] || { stars: 0, score: 0, gold: false };
      res.newBest = res.score > old.score;
      b[g.diff] = { stars: Math.max(old.stars, res.stars), score: Math.max(old.score, res.score), gold: old.gold || res.gold };
      KG.save.picks += res.picks; KG.save.fans += Math.round(res.score / 40);
      KG.store();
    } else if (res.stars && o.jam) { res.picks = 5; KG.save.picks += 5; KG.store(); }
    res.practice = g.speed < 1;
    setTimeout(function () { KG.UI.results(res); }, why === "fail" ? 900 : 1500);
  }

  G.pause = function () {
    if (!G.on || G.paused || !g || g.done) return;
    G.paused = true; A.pause();
    for (var i = 0; i < 5; i++) if (pressed[i]) G.release(i);
    KG.UI.show("pause", true);
  };
  G.resume = function () { if (!G.paused) return; G.paused = false; A.resume(); KG.UI.show("play"); };
  G.quit = function () { G.on = false; G.paused = false; if (g) g.done = true; A.resume(); A.stopSong(); };
  G.finishJam = function () { if (g && g.free && !g.done) { G.paused = false; A.resume(); finish("end"); } };
  // for the tests: let the band play the player's part perfectly (or badly)
  G.auto = function (rate) {
    G.autoRate = rate;
  };
  G.autoStep = function () {
    if (G.autoRate == null || !G.on || G.paused || !g || g.free) return;
    var tv = g.tv, ch = g.chart;
    for (var i = g.first; i < ch.length; i++) {
      var n = ch[i]; if (n.t > tv + 0.02) break;
      if (!n.hit && !n.missed && n.t <= tv + 0.02) {
        if (n.skip == null) n.skip = Math.random() > G.autoRate;
        if (!n.skip) { pressed[n.lane] = false; G.press(n.lane); if (!n.dur) { var l = n.lane; setTimeout(function () { G.release(l); }, 60); } }
      }
    }
    for (i = 0; i < 5; i++) if (hold[i] && !hold[i].free && tv >= hold[i].until - 0.05) G.release(i);
    if (g.spFill >= 0.5 && !g.sp) G.star();
  };
})();

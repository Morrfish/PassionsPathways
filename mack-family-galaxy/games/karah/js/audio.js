// All sound is made here with WebAudio: drums, basses, guitars, the keytar, effects. No sound files.
// Songs are scheduled against the audio clock (AudioContext.currentTime), never against picture frames.
(function () {
  "use strict";
  var KG = window.KG;
  var A = KG.Audio = { ctx: null, ready: false };
  var ctx, master, comp, bus = {}, noise, shaper;
  var off = 0, fake = 0, lastPerf = 0, paused = false;
  // every player has a bus of their own (bus.part, bus.part1...): a miss turns only that player's instrument down
  var PNAMES = ["part", "part1", "part2", "part3"], PARTS = [];
  function partBus(i) { return bus[PNAMES[i || 0]]; }
  function setParts() { PARTS = PNAMES.map(function (n) { return bus[n]; }); }

  // ---- instrument sounds. w/w2 wave shapes, oct2 second wave's pitch offset, cut/env filter, a/d/s/r loudness shape
  var BASS = { w: "sawtooth", w2: "triangle", oct2: 12, m2: 0.35, a: 0.004, d: 0.18, s: 0.7, r: 0.07, cut: 260, env: 1300, fd: 0.13, q: 3, g: 0.55 };
  function mk(base, o) { var r = {}, k; for (k in base) r[k] = base[k]; for (k in o) r[k] = o[k]; return r; }
  A.BASSES = [
    mk(BASS, {}), mk(BASS, { w2: "square", env: 2100, m2: 0.3 }), mk(BASS, { w: "square", q: 7, env: 2600 }), mk(BASS, { w: "triangle", w2: "sawtooth", oct2: 0, det: 14, m2: 0.6, env: 1600, g: 0.7 }),
    mk(BASS, { w: "triangle", env: 700, vib: 5, g: 0.8 }), mk(BASS, { cut: 200, w2: "sine", oct2: -12, m2: 0.8, env: 1000 }), mk(BASS, { w: "square", env: 3600, fd: 0.28, q: 6 }),
    mk(BASS, { q: 10, env: 3200, fd: 0.06 }), mk(BASS, { w: "triangle", w2: "square", d: 0.1, s: 0.45, env: 1800, g: 0.7 }), mk(BASS, { w: "triangle", w2: "sine", oct2: 24, m2: 0.5, env: 900, g: 0.8 }),
    mk(BASS, { cut: 320, env: 800, vib: 4 }), mk(BASS, { w2: "sawtooth", oct2: 12, det: 10, m2: 0.6, env: 1700 })
  ];
  var LEAD = { w: "sawtooth", w2: "square", oct2: 0, det: 8, m2: 0.5, a: 0.01, d: 0.2, s: 0.75, r: 0.09, cut: 1400, env: 2600, fd: 0.2, q: 2, g: 0.3, vib: 5.5 };
  A.SOUNDS = {
    lead: LEAD,
    bell: mk(LEAD, { w: "sine", w2: "sine", oct2: 12, det: 0, m2: 0.4, d: 0.5, s: 0.3, cut: 4000, env: 1000, vib: 0, g: 0.42 }),
    clav: mk(LEAD, { w: "square", w2: "sawtooth", d: 0.12, s: 0.35, q: 6, cut: 900, env: 3000, fd: 0.08, vib: 0 }),
    twang: mk(LEAD, { w: "sawtooth", w2: "triangle", oct2: 12, d: 0.25, s: 0.3, cut: 1800, env: 3500, fd: 0.1, vib: 0, q: 4 }),
    crunch: { w: "sawtooth", w2: "sawtooth", oct2: 0, det: 9, m2: 0.7, a: 0.004, d: 0.3, s: 0.6, r: 0.05, cut: 1200, env: 1500, fd: 0.15, q: 1, g: 0.2, drive: 1 },
    clean: { w: "triangle", w2: "sawtooth", oct2: 0, det: 5, m2: 0.35, a: 0.004, d: 0.22, s: 0.25, r: 0.08, cut: 1500, env: 2500, fd: 0.1, q: 1, g: 0.2 },
    soft: { w: "triangle", w2: "sine", oct2: 12, m2: 0.3, a: 0.02, d: 0.5, s: 0.4, r: 0.2, cut: 1800, env: 800, fd: 0.3, q: 1, g: 0.22 },
    pad: { w: "sawtooth", w2: "sawtooth", oct2: 0, det: 12, m2: 0.8, a: 0.3, d: 0.5, s: 0.8, r: 0.4, cut: 700, env: 500, fd: 0.8, q: 1, g: 0.07 },
    // the players' own instruments
    felix: mk(LEAD, { w: "square", w2: "square", oct2: 12, m2: 0.35, vib: 7, cut: 2200, g: 0.26 }),
    oliver: mk(LEAD, { w: "sawtooth", w2: "sawtooth", oct2: -12, m2: 0.5, q: 9, env: 3200, fd: 0.3, g: 0.3 }),
    eli: { w: "sawtooth", w2: "triangle", oct2: 12, det: 4, m2: 0.5, a: 0.003, d: 0.2, s: 0.25, r: 0.08, cut: 2200, env: 3000, fd: 0.08, q: 2, g: 0.2 },
    laurel: { w: "triangle", w2: "sawtooth", oct2: 12, det: 3, m2: 0.25, a: 0.003, d: 0.35, s: 0.15, r: 0.12, cut: 2600, env: 2500, fd: 0.12, q: 1, g: 0.26 },
    rick: mk(LEAD, { w2: "sawtooth", oct2: 12, det: 10, m2: 0.7, cut: 1700, g: 0.28 }),
    courtnee: mk(LEAD, { w: "square", w2: "sawtooth", det: 16, m2: 0.8, env: 4200, fd: 0.35, q: 5, vib: 6, g: 0.26 }),
    gremlin: mk(BASS, { w: "square", w2: "square", oct2: 12, q: 8, env: 2800, drive: 1, g: 0.4 }),
    yeti: mk(BASS, { w: "triangle", w2: "sine", oct2: -12, m2: 0.9, env: 500, d: 0.4, g: 0.9 }),
    alien: mk(BASS, { w: "triangle", w2: "square", oct2: 19, m2: 0.2, q: 13, env: 3200, fd: 0.22, g: 0.75 }),
    feedback: mk(BASS, { w2: "sawtooth", oct2: 12, det: 28, m2: 0.7, env: 3200, drive: 1, g: 0.4 })
  };

  A.init = function () {
    if (ctx) { if (ctx.state === "suspended" && !paused) ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = A.ctx = new AC(); } catch (e) { return; }
    master = ctx.createGain(); comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.15;
    master.connect(comp); comp.connect(ctx.destination);
    shaper = ctx.createWaveShaper();
    var curve = new Float32Array(257); for (var i = 0; i < 257; i++) { var x = i / 128 - 1; curve[i] = Math.tanh(x * 4); }
    shaper.curve = curve;
    var sg = ctx.createGain(); sg.gain.value = 0.45; shaper.connect(sg); sg.connect(master);
    ["drums", "bass", "comp", "lead", "rival", "sfx", "song"].concat(PNAMES).forEach(function (n) { bus[n] = ctx.createGain(); });
    setParts();
    bus.song.connect(master); bus.sfx.connect(master);
    ["drums", "bass", "comp", "lead", "rival"].concat(PNAMES).forEach(function (n) { bus[n].connect(bus.song); });
    bus.drums.gain.value = 0.85; bus.bass.gain.value = 0.9; bus.comp.gain.value = 0.75; bus.lead.gain.value = 0.8; bus.sfx.gain.value = 0.8;
    var len = ctx.sampleRate, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noise = b;
    A.ready = true; A.setSound(KG.save.sound);
    lastPerf = performance.now(); fake = ctx.currentTime;
  };
  A.setSound = function (on) { KG.save.sound = on; if (master) master.gain.value = on ? KG.save.vol : 0; };

  // the clock: the audio clock while sound is running, a stand-in that keeps counting when it is not
  A.now = function () {
    var p = performance.now(), dt = (p - lastPerf) / 1000; lastPerf = p;
    if (ctx && ctx.state === "running") { fake = ctx.currentTime + off; }
    else if (!paused) { fake += Math.min(dt, 0.1); if (ctx) off = fake - ctx.currentTime; }
    return fake;
  };
  function at(t) { return Math.max(ctx.currentTime, t - off); }      // song clock -> audio clock
  A.latency = function () { return ctx ? (ctx.outputLatency || ctx.baseLatency || 0) : 0; };

  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function tone(t, midi, dur, P, dest, vel) {
    var f = hz(midi), g = ctx.createGain(), fl = ctx.createBiquadFilter(), o1 = ctx.createOscillator(), peak = P.g * (vel == null ? 1 : vel), o2 = null;
    dur = Math.max(0.05, dur);
    o1.type = P.w; o1.frequency.value = f;
    fl.type = "lowpass"; fl.Q.value = P.q || 1;
    fl.frequency.setValueAtTime(Math.min(12000, P.cut + P.env), t); fl.frequency.exponentialRampToValueAtTime(Math.max(80, P.cut), t + P.fd);
    o1.connect(fl);
    if (P.w2) {
      o2 = ctx.createOscillator(); o2.type = P.w2; o2.frequency.value = f * Math.pow(2, (P.oct2 || 0) / 12); o2.detune.value = P.det || 0;
      var g2 = ctx.createGain(); g2.gain.value = P.m2 == null ? 0.5 : P.m2; o2.connect(g2); g2.connect(fl);
    }
    fl.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + P.a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0005, peak * P.s), t + P.a + P.d);
    var end = t + dur;
    g.gain.setValueAtTime(Math.max(0.0005, peak * P.s), Math.max(end, t + P.a + P.d + 0.001)); g.gain.linearRampToValueAtTime(0.0001, Math.max(end, t + P.a + P.d + 0.001) + P.r);
    if (P.drive && dest !== bus.rival && PARTS.indexOf(dest) < 0) { g.connect(shaper); } else g.connect(dest);
    var lfo = null;
    if (P.vib && dur > 0.3) {
      lfo = ctx.createOscillator(); lfo.frequency.value = P.vib; var lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + 0.35);
      lfo.connect(lg); lg.connect(o1.frequency); if (o2) lg.connect(o2.frequency); lfo.start(t); lfo.stop(end + P.r + 0.05);
    }
    o1.start(t); o1.stop(end + P.r + 0.05); if (o2) { o2.start(t); o2.stop(end + P.r + 0.05); }
    return { g: g, o1: o1, o2: o2, end: end };
  }
  function nz(t, dur, type, freq, q, vol, dest, decay) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + (decay || dur));
    s.connect(f); f.connect(g); g.connect(dest || bus.drums); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function blip(t, f0, f1, dur, vol, type, dest) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(dest || bus.drums); o.start(t); o.stop(t + dur + 0.02);
  }
  var DRUM = {
    kick: function (t, v) { blip(t, 150, 42, 0.22, v, "sine"); nz(t, 0.02, "lowpass", 1200, 1, v * 0.3); },
    snare: function (t, v) { nz(t, 0.16, "bandpass", 1900, 0.7, v * 0.7); blip(t, 230, 150, 0.09, v * 0.4, "triangle"); },
    hat: function (t, v) { nz(t, 0.04, "highpass", 7500, 1, v * 0.32); },
    ohat: function (t, v) { nz(t, 0.22, "highpass", 6800, 1, v * 0.3); },
    crash: function (t, v) { nz(t, 1.1, "highpass", 4500, 0.5, v * 0.4); },
    tom: function (t, v, e) { blip(t, (e.f || 120) * 1.5, e.f || 120, 0.2, v * 0.8, "sine"); },
    cow: function (t, v) { blip(t, 800, 780, 0.09, v * 0.25, "square"); blip(t, 540, 530, 0.09, v * 0.2, "square"); },
    clap: function (t, v) { nz(t, 0.12, "bandpass", 1400, 1.2, v * 0.8); },
    // the Smash Hits album: a crowd of hands, and a giant foot on the floor
    claps: function (t, v) { nz(t, 0.05, "bandpass", 1300, 1.4, v * 0.5); nz(t + 0.013, 0.05, "bandpass", 1700, 1.4, v * 0.5); nz(t + 0.027, 0.16, "bandpass", 1500, 1, v * 0.75); },
    stomp: function (t, v) { blip(t, 130, 34, 0.36, v * 1.05, "sine"); blip(t, 64, 30, 0.3, v * 0.5, "triangle"); nz(t, 0.09, "lowpass", 420, 1, v * 0.55); },
    stick: function (t, v) { blip(t, 1800, 1500, 0.04, v * 0.5, "square"); }
  };

  // ---------------------------------------------------------------- playing a song
  var song = null;
  // cfg: { part: "bass"|"lead"|"rhythm"|null, preset, rivalPreset, bassPreset, speed, auto (band plays everything), vol }
  // or, with several players: { players: [{ part, preset }], ... }. A player with .auto set is played by the band.
  A.startSong = function (built, cfg) {
    if (!cfg.players) cfg.players = cfg.part ? [{ part: cfg.part, preset: cfg.preset }] : [];
    var own = {}; cfg.players.forEach(function (pl, i) { own[pl.part] = i; });
    if (!ctx) { song = { fake: true, t0: A.now() + 2.6, len: built.beats * built.spb / (cfg.speed || 1), q: [], i: 0, cfg: cfg, built: built }; return song; }
    A.stopSong();
    var sp = cfg.speed || 1, k = built.spb / sp, q = [], st = built.style;
    built.ev.forEach(function (e) { q.push({ t: e.b * k, e: e }); });
    Object.keys(built.parts).forEach(function (pn) {
      if (cfg.mute && cfg.mute[pn]) return;
      if (own[pn] == null && pn !== "bass" && pn !== "lead" && pn !== "rhythm") return;     // an extra part nobody plays
      built.parts[pn].forEach(function (n) { q.push({ t: n.b * k, n: n, pn: pn, pi: own[pn] }); });
    });
    if (!cfg.noCount) for (var c = 0; c < 4; c++) q.push({ t: (-4 + c) * k, e: { k: "stick", v: 1 } });
    q.sort(function (a, b) { return a.t - b.t; });
    song = { t0: A.now() + (cfg.noCount ? 0.4 : Math.max(2.6, 4 * k + 0.6)), q: q, i: 0, cfg: cfg, built: built, k: k, len: built.beats * k, st: st };
    bus.song.gain.cancelScheduledValues(ctx.currentTime); bus.song.gain.value = cfg.vol == null ? 1 : cfg.vol;
    var pg = cfg.players.length > 2 ? 0.85 : 1; song.pg = pg;
    PARTS.forEach(function (b) { b.gain.cancelScheduledValues(ctx.currentTime); b.gain.value = pg; }); bus.rival.gain.value = 1;
    return song;
  };
  A.songTime = function () { return song ? A.now() - song.t0 : 0; };
  A.songLen = function () { return song ? song.len : 0; };
  A.tick = function () {
    if (!song || song.fake || !ctx || paused) return;
    var now = A.now() - song.t0, q = song.q, cfg = song.cfg, k = song.k, st = song.st;
    while (song.i < q.length && q[song.i].t < now + 0.22) {
      var it = q[song.i++], t = at(song.t0 + it.t);
      if (it.t < now - 0.3) continue;                       // too late to matter (after a long stall)
      if (it.e) {
        var e = it.e;
        if (DRUM[e.k]) DRUM[e.k](t, e.v, e);
        else if (e.k === "comp") e.ch.forEach(function (p) { tone(t, p, e.d * k, A.SOUNDS[st.chord === "crunch" ? "clean" : st.chord], bus.comp, e.v); });
        else if (e.k === "pad") e.ch.forEach(function (p) { tone(t, p, e.d * k, A.SOUNDS.pad, bus.comp, e.v); });
        continue;
      }
      var n = it.n, mine = it.pi != null, pl = mine ? cfg.players[it.pi] : null, rivalTurn = n.rv;
      if (mine && n.chart && !cfg.auto && !pl.auto) continue;          // the player makes this note
      if (mine && pl.quiet) continue;                       // this player is sitting out: their instrument is silent
      var dest = mine ? (rivalTurn ? bus.rival : partBus(it.pi)) : bus[it.pn === "rhythm" ? "comp" : it.pn];
      var P = mine ? (rivalTurn ? cfg.rivalPreset : pl.preset) : it.pn === "bass" ? A.BASSES[0] : it.pn === "lead" ? A.SOUNDS[st.leadS] : A.SOUNDS[st.chord];
      playNoteAt(t, n, n.d * k, P, dest, !!n.ch);
    }
  };
  function playNoteAt(t, n, dur, P, dest, chord) {
    if (chord && n.ch) { var v = null; n.ch.forEach(function (p, i) { v = tone(t + i * 0.008, p, dur, P, dest, 0.8); }); return v; }
    if (n.slap) nz(t, 0.03, "bandpass", 2600, 2, 0.35, dest);
    return tone(t, n.p, dur, P, dest, 1);
  }
  // the player hit a note: sound it right now
  // pi: which player (0 when there is only one)
  A.hit = function (n, dur, twinUp, pi) {
    if (!ctx || !song || song.fake) return null;
    var pl = song.cfg.players[pi || 0], t = ctx.currentTime + 0.001, b = partBus(pi);
    if (!pl) return null;
    b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(song.pg || 1, t, 0.01);
    if (twinUp) return tone(t, n.p + 12, Math.max(dur, n.d * song.k), pl.preset, b, 0.6);
    return playNoteAt(t, n, Math.max(dur, n.d * song.k), pl.preset, b, !!n.ch);
  };
  A.miss = function (pi) { if (ctx && song && !song.fake) partBus(pi).gain.setTargetAtTime(0.0001, ctx.currentTime, 0.015); };
  // Band Mode: a player whose controller dropped out is played by the band (auto); one who is sitting out is silent (quiet)
  A.setPlayer = function (pi, auto, quiet) {
    if (!song || !song.cfg.players[pi]) return;
    song.cfg.players[pi].auto = !!auto; song.cfg.players[pi].quiet = !!quiet;
    if (ctx && !song.fake) partBus(pi).gain.setTargetAtTime(quiet ? 0.0001 : song.pg || 1, ctx.currentTime, 0.02);
  };
  A.cut = function (v) { if (v && ctx) { var t = ctx.currentTime; try { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0.0001, t, 0.03); } catch (e) { /* already over */ } } };
  A.bend = function (v, cents) { if (v && v.o1) { v.o1.detune.value = cents; if (v.o2) v.o2.detune.value = cents; } };
  A.free = function (midi, P, dur) { if (ctx) { bus.part.gain.value = 1; return tone(ctx.currentTime + 0.001, midi, dur || 0.4, P, bus.part, 1); } return null; };
  A.stopSong = function () {
    if (song && ctx && !song.fake) {
      var t = ctx.currentTime, old = bus.song;
      old.gain.cancelScheduledValues(t); old.gain.setTargetAtTime(0.0001, t, 0.05);
      // everything already scheduled is on the old song bus: swap in a fresh one
      setTimeout(function () { try { old.disconnect(); } catch (e) { /* gone */ } }, 600);
      bus.song = ctx.createGain(); bus.song.connect(master);
      ["drums", "bass", "comp", "lead", "rival"].concat(PNAMES).forEach(function (n) { var v = bus[n].gain.value; bus[n] = ctx.createGain(); bus[n].gain.value = PNAMES.indexOf(n) >= 0 || n === "rival" ? 1 : v; bus[n].connect(bus.song); });
      setParts();
    }
    song = null;
  };
  A.fade = function (v, secs) { if (ctx && song && !song.fake) bus.song.gain.setTargetAtTime(v, ctx.currentTime, secs || 0.3); };
  A.pause = function () { paused = true; A.now(); if (ctx && ctx.state === "running") ctx.suspend(); };
  A.resume = function () { paused = false; lastPerf = performance.now(); if (ctx && ctx.state === "suspended") ctx.resume(); };
  A.isPaused = function () { return paused; };

  // ---------------------------------------------------------------- little sounds
  A.sfx = function (name, x) {
    if (!ctx || ctx.state !== "running") return;
    var t = ctx.currentTime + 0.001, d = bus.sfx;
    if (name === "move") blip(t, 520, 620, 0.05, 0.12, "triangle", d);
    else if (name === "ok") { blip(t, 620, 930, 0.09, 0.2, "triangle", d); blip(t + 0.07, 930, 1240, 0.1, 0.16, "triangle", d); }
    else if (name === "back") blip(t, 500, 300, 0.1, 0.16, "triangle", d);
    else if (name === "no") { blip(t, 200, 150, 0.14, 0.2, "square", d); }
    else if (name === "clunk") { blip(t, 170 + Math.random() * 40, 90, 0.09, 0.22, "square", d); nz(t, 0.05, "bandpass", 700, 2, 0.15, d); }
    else if (name === "buy") { [0, 4, 7, 12].forEach(function (s, i) { blip(t + i * 0.07, hz(72 + s), hz(72 + s), 0.14, 0.18, "triangle", d); }); }
    else if (name === "star") { [0, 7, 12, 16, 19, 24].forEach(function (s, i) { blip(t + i * 0.05, hz(69 + s), hz(69 + s) * 1.01, 0.2, 0.14, "sawtooth", d); }); nz(t, 0.9, "highpass", 5000, 0.5, 0.2, d); }
    else if (name === "phrase") { [12, 19, 24].forEach(function (s, i) { blip(t + i * 0.06, hz(72 + s), hz(72 + s), 0.16, 0.15, "sine", d); }); }
    else if (name === "cheer") { nz(t, 1.6, "bandpass", 1300, 0.4, 0.3 * (x || 1), d, 1.5); nz(t, 1.2, "bandpass", 2600, 0.6, 0.15 * (x || 1), d, 1.1); }
    else if (name === "boo") { blip(t, 160, 110, 0.6, 0.2, "sawtooth", d); }
    else if (name === "win") { [0, 4, 7, 12, 16, 12, 16, 19, 24].forEach(function (s, i) { blip(t + i * 0.11, hz(64 + s), hz(64 + s), 0.22, 0.2, "triangle", d); }); }
    else if (name === "lose") { [7, 5, 3, 0].forEach(function (s, i) { blip(t + i * 0.2, hz(57 + s), hz(57 + s) * 0.97, 0.3, 0.2, "triangle", d); }); }
    else if (name === "click") DRUM.stick(t, 1);
    else if (name === "mult") blip(t, 700, 1400, 0.12, 0.14, "square", d);
  };
  A.clickAt = function (t) { if (ctx) A.click(at(t)); };
  A.click = function (when) { if (ctx) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = "square"; o.frequency.value = 1500; g.gain.setValueAtTime(0.3, when); g.gain.exponentialRampToValueAtTime(0.001, when + 0.05); o.connect(g); g.connect(bus.sfx); o.start(when); o.stop(when + 0.06); } };
})();

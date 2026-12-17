// TITAN WASTE LAND - sound.
// Evan picked "FM synth (Genesis-style)" for the sound, so every sound and every
// note of music is made with FM synthesis: one sine wave (the modulator) wobbles
// the pitch of another (the carrier). Nothing is a recording.
var TW = window.TW || (window.TW = {});

TW.audio = (function () {
  var ctx = null, master, musicBus, sfxBus, noiseBuf, verb;
  var vol = { master: 0.8, music: 0.55, sfx: 0.9 };

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = vol.master;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = vol.music; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = vol.sfx; sfxBus.connect(master);
    // white noise buffer for gunshots / explosions / drums
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // simple echo "room" for the epic mood
    verb = ctx.createDelay(1); verb.delayTime.value = 0.23;
    var fb = ctx.createGain(); fb.gain.value = 0.32; var vf = ctx.createBiquadFilter(); vf.type = 'lowpass'; vf.frequency.value = 2200;
    verb.connect(vf); vf.connect(fb); fb.connect(verb); var vo = ctx.createGain(); vo.gain.value = 0.35; vf.connect(vo); vo.connect(master);
  }

  // ---- one FM voice: carrier sine + modulator sine (2-operator, like a Genesis YM2612 channel uses 4)
  // o: {f, t, dur, ratio, index, a, d, s, r, gain, dest, slide, idxDecay, type, echo}
  function fm(o) {
    if (!ctx) return;
    var t = o.t || ctx.currentTime, dur = o.dur || 0.2, f = o.f;
    var car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), amp = ctx.createGain();
    car.type = o.type || 'sine'; mod.type = 'sine';
    car.frequency.setValueAtTime(f, t); mod.frequency.setValueAtTime(f * (o.ratio || 1), t);
    if (o.slide) { car.frequency.exponentialRampToValueAtTime(Math.max(20, f * o.slide), t + dur); mod.frequency.exponentialRampToValueAtTime(Math.max(20, f * o.slide * (o.ratio || 1)), t + dur); }
    var idx = (o.index == null ? 2 : o.index) * f;
    mg.gain.setValueAtTime(idx, t);
    mg.gain.exponentialRampToValueAtTime(Math.max(0.01, idx * (o.idxDecay == null ? 0.2 : o.idxDecay)), t + dur);
    var g = o.gain == null ? 0.2 : o.gain, a = o.a || 0.005, dc = o.d || 0.1, s = o.s == null ? 0.6 : o.s, r = o.r || 0.08;
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(g, t + a);
    amp.gain.linearRampToValueAtTime(g * s, t + a + dc);
    amp.gain.setValueAtTime(g * s, t + dur);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
    mod.connect(mg); mg.connect(car.frequency); car.connect(amp);
    var dest = o.dest || sfxBus;
    if (o.pan != null && ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = o.pan; amp.connect(p); p.connect(dest); if (o.echo) p.connect(verb); }
    else { amp.connect(dest); if (o.echo) amp.connect(verb); }
    car.start(t); mod.start(t); car.stop(t + dur + r + 0.05); mod.stop(t + dur + r + 0.05);
  }

  // filtered noise burst
  function noise(o) {
    if (!ctx) return;
    var t = o.t || ctx.currentTime, src = ctx.createBufferSource(); src.buffer = noiseBuf;
    src.playbackRate.value = o.rate || 1;
    var f = ctx.createBiquadFilter(); f.type = o.ftype || 'lowpass'; f.frequency.setValueAtTime(o.freq || 3000, t);
    if (o.fend) f.frequency.exponentialRampToValueAtTime(o.fend, t + (o.dur || 0.2));
    f.Q.value = o.q || 0.8;
    var g = ctx.createGain(); g.gain.setValueAtTime(o.gain || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (o.dur || 0.2));
    src.connect(f); f.connect(g);
    var dest = o.dest || sfxBus;
    if (o.pan != null && ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(dest); if (o.echo) p.connect(verb); }
    else { g.connect(dest); if (o.echo) g.connect(verb); }
    src.start(t, Math.random() * 1.5); src.stop(t + (o.dur || 0.2) + 0.05);
  }

  // ---------------------------------------------------------------- sound effects
  var S = {
    carbine: function (v, p) { v = v || 1; noise({ freq: 5000, fend: 400, dur: 0.16, gain: 0.45 * v, pan: p, echo: true }); fm({ f: 90, slide: 0.4, dur: 0.08, ratio: 1.41, index: 6, gain: 0.35 * v, r: 0.05, pan: p }); },
    pistol: function (v) { v = v || 1; fm({ f: 1400, slide: 0.15, dur: 0.14, ratio: 0.5, index: 4, gain: 0.25 * v, r: 0.05, echo: true }); fm({ f: 300, slide: 0.3, dur: 0.1, ratio: 2, index: 3, gain: 0.2 * v }); },
    hammer: function () { noise({ freq: 2500, fend: 200, dur: 0.4, gain: 0.7, echo: true }); fm({ f: 60, slide: 0.35, dur: 0.25, ratio: 1, index: 8, gain: 0.6, r: 0.1 }); },
    railCharge: function () { fm({ f: 200, slide: 6, dur: 0.75, ratio: 3.01, index: 2, idxDecay: 3, gain: 0.12, a: 0.05, s: 1, r: 0.05 }); },
    rail: function () { fm({ f: 3000, slide: 0.05, dur: 0.5, ratio: 0.51, index: 9, gain: 0.35, r: 0.2, echo: true }); noise({ freq: 8000, fend: 300, dur: 0.5, gain: 0.5, ftype: 'bandpass', echo: true }); fm({ f: 50, slide: 0.5, dur: 0.4, ratio: 1, index: 6, gain: 0.5 }); },
    bow: function () { fm({ f: 220, slide: 0.6, dur: 0.12, ratio: 3.5, index: 3, gain: 0.25 }); noise({ freq: 1500, dur: 0.1, gain: 0.2 }); },
    swing: function () { noise({ freq: 600, fend: 3000, dur: 0.18, gain: 0.25, ftype: 'bandpass', q: 2 }); },
    stab: function () { fm({ f: 140, slide: 0.5, dur: 0.1, ratio: 2.7, index: 5, gain: 0.35 }); noise({ freq: 1200, dur: 0.1, gain: 0.3 }); },
    throwIt: function () { noise({ freq: 400, fend: 1800, dur: 0.22, gain: 0.2, ftype: 'bandpass', q: 1.5 }); },
    explode: function (v, p) { v = v || 1; noise({ freq: 1800, fend: 60, dur: 1.4, gain: 0.9 * v, pan: p, echo: true }); fm({ f: 55, slide: 0.3, dur: 0.9, ratio: 1.4, index: 10, gain: 0.7 * v, r: 0.3, pan: p }); },
    implode: function () { fm({ f: 60, slide: 12, dur: 1.0, ratio: 0.5, index: 4, gain: 0.3, a: 0.6, s: 1, echo: true }); },
    reload: function () { var t = ctx ? ctx.currentTime : 0; fm({ t: t, f: 900, dur: 0.03, ratio: 3.3, index: 5, gain: 0.15 }); fm({ t: t + 0.5, f: 700, dur: 0.04, ratio: 2.3, index: 6, gain: 0.18 }); fm({ t: t + 1.1, f: 1200, dur: 0.04, ratio: 3.7, index: 6, gain: 0.2 }); },
    empty: function () { fm({ f: 1800, dur: 0.02, ratio: 4, index: 3, gain: 0.12 }); },
    hit: function () { fm({ f: 2400, dur: 0.03, ratio: 1.5, index: 1, gain: 0.12 }); },
    head: function () { fm({ f: 3200, dur: 0.05, ratio: 2, index: 1.5, gain: 0.16 }); fm({ f: 1600, dur: 0.08, ratio: 1, index: 1, gain: 0.1 }); },
    kill: function () { fm({ f: 880, dur: 0.06, ratio: 2, index: 1, gain: 0.12 }); fm({ t: ctx.currentTime + 0.07, f: 1320, dur: 0.1, ratio: 2, index: 1, gain: 0.12 }); },
    hurt: function () { fm({ f: 120, slide: 0.6, dur: 0.15, ratio: 1.7, index: 5, gain: 0.3 }); noise({ freq: 900, dur: 0.12, gain: 0.25 }); },
    pickup: function () { var t = ctx.currentTime;[523, 659, 784, 1047].forEach(function (f, i) { fm({ t: t + i * 0.06, f: f, dur: 0.08, ratio: 2, index: 1.2, gain: 0.15, echo: true }); }); },
    part: function () { var t = ctx.currentTime;[392, 523, 659, 784, 1047, 1319].forEach(function (f, i) { fm({ t: t + i * 0.07, f: f, dur: 0.14, ratio: 3, index: 1.5, gain: 0.16, echo: true }); }); },
    step: function (v) { noise({ freq: 700, dur: 0.06, gain: 0.07 * (v || 1) }); },
    mechStep: function (v, p) { v = v || 1; fm({ f: 48, slide: 0.6, dur: 0.25, ratio: 1.41, index: 6, gain: 0.55 * v, r: 0.15, pan: p }); noise({ freq: 500, fend: 80, dur: 0.35, gain: 0.35 * v, pan: p }); fm({ f: 600, dur: 0.05, ratio: 3.5, index: 4, gain: 0.07 * v, pan: p }); },
    mechGun: function (v, p) { v = v || 1; noise({ freq: 2500, fend: 150, dur: 0.3, gain: 0.6 * v, pan: p, echo: true }); fm({ f: 45, slide: 0.5, dur: 0.15, ratio: 1, index: 9, gain: 0.55 * v, pan: p }); },
    plasmaCannon: function (v) { v = v || 1; fm({ f: 800, slide: 0.08, dur: 0.6, ratio: 0.5, index: 8, gain: 0.4 * v, r: 0.2, echo: true }); fm({ f: 70, slide: 0.4, dur: 0.4, ratio: 1, index: 6, gain: 0.5 * v }); },
    enemyShot: function (v, p) { v = v || 1; noise({ freq: 3000, fend: 300, dur: 0.14, gain: 0.32 * v, pan: p, echo: true }); fm({ f: 110, slide: 0.5, dur: 0.07, ratio: 1.3, index: 4, gain: 0.22 * v, pan: p }); },
    whiz: function () { fm({ f: 2400, slide: 0.5, dur: 0.12, ratio: 1.01, index: 0.5, gain: 0.08 }); },
    jet: function () { noise({ freq: 900, dur: 0.12, gain: 0.12, ftype: 'bandpass', q: 0.7 }); },
    land: function () { noise({ freq: 400, dur: 0.12, gain: 0.2 }); fm({ f: 70, slide: 0.6, dur: 0.08, ratio: 1, index: 3, gain: 0.2 }); },
    slide: function () { noise({ freq: 1200, fend: 400, dur: 0.6, gain: 0.18, ftype: 'bandpass' }); },
    enter: function () { var t = ctx.currentTime; fm({ t: t, f: 200, slide: 2, dur: 0.4, ratio: 2, index: 3, gain: 0.2 }); fm({ t: t + 0.35, f: 600, dur: 0.15, ratio: 3, index: 2, gain: 0.15, echo: true }); noise({ t: t, freq: 3000, fend: 200, dur: 0.6, gain: 0.25 }); },
    uiMove: function () { fm({ f: 1200, dur: 0.03, ratio: 2, index: 1, gain: 0.08 }); },
    uiOk: function () { fm({ f: 660, dur: 0.06, ratio: 2, index: 1.5, gain: 0.12 }); fm({ t: ctx.currentTime + 0.06, f: 990, dur: 0.1, ratio: 2, index: 1.5, gain: 0.12, echo: true }); },
    uiBack: function () { fm({ f: 500, slide: 0.6, dur: 0.1, ratio: 2, index: 1.5, gain: 0.1 }); },
    radio: function () { noise({ freq: 2500, dur: 0.15, gain: 0.15, ftype: 'bandpass', q: 3 }); fm({ f: 1800, dur: 0.05, ratio: 1, index: 0.5, gain: 0.06 }); },
    alarm: function () { var t = ctx.currentTime; for (var i = 0; i < 3; i++) fm({ t: t + i * 0.5, f: 520, slide: 1.4, dur: 0.35, ratio: 1, index: 1.5, gain: 0.14, echo: true }); },
    // Evan's research: "a crisp, high-pitched power-on beep followed by a moody low synth drone"
    boot: function () {
      var t = ctx.currentTime;
      fm({ t: t, f: 2093, dur: 0.12, ratio: 2, index: 0.6, gain: 0.18, r: 0.3, echo: true });
      [55, 82.4, 110, 164.8].forEach(function (f, i) { fm({ t: t + 0.4, f: f, dur: 3.2, ratio: 1.002 + i * 0.5, index: 1.4, idxDecay: 0.3, gain: 0.12, a: 1.2, d: 1, s: 0.8, r: 1.6, dest: musicBus, echo: true }); });
    }
  };

  function play(name, a, b) { if (!ctx || !S[name]) return; try { S[name](a, b); } catch (e) { } }

  // ---------------------------------------------------------------- music sequencer
  // Songs are written as note-number strings per 16th step. n = semitones above A1 (55 Hz), '.' = rest.
  function nf(n) { return 55 * Math.pow(2, n / 12); }
  var SONGS = {
    // moody title: slow minor drone + bell arpeggio
    title: { bpm: 72, steps: 32,
      bass: [0, '.', '.', '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', '.', '.', -4, '.', '.', '.', '.', '.', '.', '.', -2, '.', '.', '.', '.', '.', '.', '.'],
      lead: [24, '.', 31, '.', 27, '.', 36, '.', 24, '.', 31, '.', 34, '.', 31, '.', 20, '.', 27, '.', 24, '.', 32, '.', 22, '.', 29, '.', 26, '.', 34, '.'],
      pad: [[12, 15, 19], [8, 12, 15], [10, 14, 17]], padEvery: 8, drums: null, bassDur: 8, leadVoice: 'bell' },
    // exploring the wasteland: tense, sparse
    explore: { bpm: 96, steps: 32,
      bass: [0, '.', 0, '.', '.', 0, '.', 12, 0, '.', 0, '.', '.', 0, 10, '.', -2, '.', -2, '.', '.', -2, '.', 10, 1, '.', 1, '.', '.', 1, 13, '.'],
      lead: ['.', '.', '.', '.', 24, '.', '.', 27, '.', '.', 26, '.', '.', '.', '.', '.', '.', '.', '.', '.', 22, '.', '.', 25, '.', '.', 24, '.', 22, '.', '.', '.'],
      pad: [[12, 15, 19], [10, 13, 17], [13, 17, 20]], padEvery: 16,
      drums: 'k...h...s...h.k.k...h...s...hhs.', bassDur: 1, leadVoice: 'brass' },
    // combat: driving Genesis-style FM bass + brass stabs
    combat: { bpm: 140, steps: 32,
      bass: [0, 0, 12, 0, 0, 12, 0, 10, 0, 0, 12, 0, 3, 5, 7, 10, -2, -2, 10, -2, -2, 10, -2, 8, 1, 1, 13, 1, 3, 1, 13, 15],
      lead: [24, '.', '.', 27, '.', '.', 31, '.', 29, '.', 27, '.', 26, '.', 22, '.', 22, '.', '.', 26, '.', '.', 29, '.', 27, '.', 25, '.', 24, '.', 25, 27],
      pad: null, drums: 'k.h.s.hkk.h.s.hhk.h.s.hkk.hss.ss', bassDur: 0.9, leadVoice: 'brass' },
    win: { bpm: 110, steps: 32, once: true,
      bass: [0, '.', '.', '.', 0, '.', '.', '.', 5, '.', '.', '.', 7, '.', '.', '.', 0, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
      lead: [24, '.', 28, '.', 31, '.', 36, '.', 33, '.', 36, '.', 38, '.', 40, '.', 43, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
      pad: [[12, 16, 19]], padEvery: 32, drums: 'k.......k.......k...s...k...s...', bassDur: 3, leadVoice: 'bell' },
    lose: { bpm: 70, steps: 16, once: true,
      bass: [0, '.', '.', '.', -1, '.', '.', '.', -2, '.', '.', '.', -5, '.', '.', '.'],
      lead: [24, '.', '.', '.', 23, '.', '.', '.', 22, '.', '.', '.', 19, '.', '.', '.'],
      pad: null, drums: null, bassDur: 3, leadVoice: 'bell' }
  };
  var cur = null, step = 0, nextT = 0, timer = null, songName = '';
  function voice(kind, f, t, dur, g) {
    if (kind === 'bell') fm({ f: f, t: t, dur: dur, ratio: 3.5, index: 2.5, idxDecay: 0.05, gain: g, a: 0.003, d: 0.4, s: 0.2, r: 0.6, dest: musicBus, echo: true });
    else if (kind === 'brass') fm({ f: f, t: t, dur: dur, ratio: 1, index: 3, idxDecay: 0.5, gain: g, a: 0.03, d: 0.1, s: 0.75, r: 0.1, dest: musicBus, echo: true });
    else if (kind === 'bass') fm({ f: f, t: t, dur: dur, ratio: 1, index: 5, idxDecay: 0.15, gain: g, a: 0.004, d: 0.12, s: 0.5, r: 0.05, dest: musicBus });
    else if (kind === 'pad') fm({ f: f, t: t, dur: dur, ratio: 2.001, index: 0.9, idxDecay: 1, gain: g, a: 0.6, d: 0.5, s: 0.8, r: 0.8, dest: musicBus, echo: true });
  }
  function drum(ch, t) {
    if (ch === 'k') fm({ f: 140, t: t, slide: 0.25, dur: 0.12, ratio: 1, index: 2, gain: 0.5, r: 0.05, dest: musicBus });
    else if (ch === 's') { noise({ t: t, freq: 4000, fend: 900, dur: 0.14, gain: 0.25, dest: musicBus }); fm({ f: 210, t: t, slide: 0.6, dur: 0.06, ratio: 1.6, index: 3, gain: 0.15, dest: musicBus }); }
    else if (ch === 'h') noise({ t: t, freq: 9000, dur: 0.04, gain: 0.07, ftype: 'highpass', dest: musicBus });
  }
  function tick() {
    if (!ctx || !cur) return;
    var spb = 60 / cur.bpm / 4;
    while (nextT < ctx.currentTime + 0.25) {
      var i = step % cur.steps;
      var b = cur.bass[i]; if (b !== '.' && b != null) voice('bass', nf(b), nextT, spb * cur.bassDur, 0.2);
      var l = cur.lead[i]; if (l !== '.' && l != null) voice(cur.leadVoice, nf(l), nextT, spb * 1.6, cur.leadVoice === 'bell' ? 0.07 : 0.06);
      if (cur.pad && i % cur.padEvery === 0) { var ch = cur.pad[(i / cur.padEvery) % cur.pad.length]; ch.forEach(function (n) { voice('pad', nf(n), nextT, spb * cur.padEvery * 0.95, 0.035); }); }
      if (cur.drums) drum(cur.drums[i], nextT);
      nextT += spb; step++;
      if (cur.once && step >= cur.steps) { cur = null; return; }
    }
  }
  function music(name) {
    if (!ctx) return;
    if (name === songName && cur) return;
    songName = name; cur = SONGS[name] || null; step = 0; nextT = ctx.currentTime + 0.08;
    if (!timer) timer = setInterval(tick, 50);
  }
  function setVol(k, v) { vol[k] = v; if (!ctx) return; if (k === 'master') master.gain.value = v; if (k === 'music') musicBus.gain.value = v; if (k === 'sfx') sfxBus.gain.value = v; }

  // continuous jetpack hiss
  var jetSrc = null, jetGain = null;
  function jet(on) {
    if (!ctx) return;
    if (!jetSrc) {
      jetSrc = ctx.createBufferSource(); jetSrc.buffer = noiseBuf; jetSrc.loop = true;
      var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.6;
      jetGain = ctx.createGain(); jetGain.gain.value = 0; jetSrc.connect(f); f.connect(jetGain); jetGain.connect(sfxBus); jetSrc.start();
    }
    jetGain.gain.setTargetAtTime(on ? 0.22 : 0, ctx.currentTime, 0.05);
  }

  return { init: init, play: play, music: music, setVol: setVol, vol: vol, jet: jet, get song() { return songName; }, get ready() { return !!ctx; } };
})();

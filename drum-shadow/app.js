// Drum Shadow: listens to the player, finds the beat, and runs a drummer
// that comes in on time and keeps following.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var HOP = 256;

  // ---------- settings ----------
  var settings = { style: 'rock', kit: 'studio', vol: 80, follow: 'tight', fills: 'some', dynamics: true, autoStop: true,
    headphones: false, sens: 50, latencyMs: null, muteInt: false, bass: true, bassVol: 75, keys: true, keysVol: 60, keysSound: 'piano', bpm: 100,
    gtr: true, gtrVol: 55, gtrSound: 'clean', lead: true, leadVol: 50, leadAmount: 'some',
    bassHigh: !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) };
  try { Object.assign(settings, JSON.parse(localStorage.getItem('drumShadow.v1') || '{}')); } catch (e) {}
  function save() { try { localStorage.setItem('drumShadow.v1', JSON.stringify(settings)); } catch (e) {} }
  function styleById(id) { return DRUM_STYLES.filter(function (s) { return s.id === id; })[0] || DRUM_STYLES[0]; }

  // ---------- audio ----------
  var ctx = null, tracker = null, worklet = null, micStream = null, micNode = null, micOn = false;
  var chords = new ChordTracker(), bassBus, keysBus, gtrBus, gtrIn, gtrShape, gtrPost, leadBus, refDelay, refGain;
  var drumBus, kitFilter, kit = null, kitId = null, openHat = null, audioReady = null;
  var midi = null, midiIn = null, midiOut = null, midiInUsed = false;

  function outLat() { return ctx ? (ctx.outputLatency || ctx.baseLatency || 0.02) : 0.02; }
  // round trip: from scheduling a drum hit to the mic hearing it
  function L() { return settings.latencyMs != null ? settings.latencyMs / 1000 : outLat() + 0.045; }
  // time of something that happens "now" at the player's hands, on the tracker's clock
  function handsNow() { return ctx.currentTime + L() - outLat(); }

  function ensureAudio() {
    if (audioReady) { if (ctx.state !== 'running') ctx.resume(); return audioReady; }
    var AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC({ latencyHint: 'interactive' });
    tracker = new BeatTracker(ctx.sampleRate / HOP);
    applySens();
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.15;
    comp.connect(ctx.destination);
    kitFilter = ctx.createBiquadFilter(); kitFilter.type = 'lowpass'; kitFilter.frequency.value = 20000;
    kitFilter.connect(comp);
    drumBus = ctx.createGain(); drumBus.connect(kitFilter);
    // a little room
    var conv = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 0.45), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    conv.buffer = ir;
    var send = ctx.createGain(); send.gain.value = 0.1;
    drumBus.connect(send); send.connect(conv); conv.connect(comp);
    bassBus = ctx.createGain(); bassBus.connect(comp);
    keysBus = ctx.createGain(); keysBus.connect(comp); keysBus.connect(send);
    // electric guitar: strings -> overdrive -> speaker-cabinet filter
    gtrIn = ctx.createGain(); gtrShape = ctx.createWaveShaper(); gtrPost = ctx.createGain();
    var cabLo = ctx.createBiquadFilter(); cabLo.type = 'lowpass'; cabLo.frequency.value = 3800;
    var cabHi = ctx.createBiquadFilter(); cabHi.type = 'highpass'; cabHi.frequency.value = 110;
    gtrBus = ctx.createGain();
    gtrIn.connect(gtrShape); gtrShape.connect(cabLo); cabLo.connect(cabHi); cabHi.connect(gtrPost); gtrPost.connect(gtrBus);
    gtrBus.connect(comp); gtrBus.connect(send);
    leadBus = ctx.createGain(); leadBus.connect(comp); leadBus.connect(send);
    applyGtrSound();
    // Everything with a pitch is also sent, delayed, to the listener as a reference,
    // so it can take the band's own sound out of what the microphone hears.
    refGain = ctx.createGain(); refDelay = ctx.createDelay(1);
    [bassBus, keysBus, gtrBus, leadBus].forEach(function (b) { b.connect(refGain); });
    refGain.connect(refDelay); applyRef();
    applyVol();
    audioReady = ctx.audioWorklet.addModule('onset-worklet.js?v=4').then(function () {
      worklet = new AudioWorkletNode(ctx, 'onset-analyzer', { numberOfInputs: 2, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' });
      refDelay.connect(worklet, 0, 1);
      worklet.port.onmessage = function (e) {
        if (e.data.chroma) { chords.push(e.data.chroma, 2048 / ctx.sampleRate); hearInfo = e.data; return; }
        var v = e.data.v, g = e.data.g;
        for (var i = 0; i < v.length; i += 2) tracker.push(g + i / 2, v[i], v[i + 1]);
      };
      var mute = ctx.createGain(); mute.gain.value = 0;
      worklet.connect(mute); mute.connect(ctx.destination);
      var keep = ctx.createConstantSource(); keep.offset.value = 0; keep.connect(worklet); keep.start();
      return loadKit(settings.kit);
    }).then(function () { return ctx.resume(); });
    return audioReady;
  }

  function loadKit(id) {
    return DrumKit.render(id, ctx.sampleRate).then(function (bufs) {
      kit = bufs; kitId = id;
      kitFilter.frequency.value = DrumKit.KITS[id].lp;
    });
  }
  function applyVol() {
    if (!drumBus) return;
    drumBus.gain.value = settings.muteInt ? 0 : Math.pow(settings.vol / 100, 1.6) * 1.1;
    bassBus.gain.value = settings.muteInt ? 0 : Math.pow(settings.bassVol / 100, 1.6) * 0.9;
    keysBus.gain.value = settings.muteInt ? 0 : Math.pow(settings.keysVol / 100, 1.6) * 0.8;
    gtrBus.gain.value = settings.muteInt ? 0 : Math.pow(settings.gtrVol / 100, 1.6) * 0.8;
    leadBus.gain.value = settings.muteInt ? 0 : Math.pow(settings.leadVol / 100, 1.6) * 0.7;
  }
  var hearInfo = null;
  function applyRef() {
    if (!refGain) return;
    refGain.gain.value = settings.headphones ? 0 : 1;        // on headphones the mic does not hear the band
    refDelay.delayTime.value = Math.min(0.95, Math.max(0, L() - 0.02));
  }
  function applyGtrSound() {
    if (!gtrShape) return;
    var drive = { clean: 1.6, crunch: 7, heavy: 28 }[settings.gtrSound] || 1.6, n = 1024, curve = new Float32Array(n);
    for (var i = 0; i < n; i++) { var x = i / (n - 1) * 2 - 1; curve[i] = Math.tanh(drive * x) / Math.tanh(drive); }
    gtrShape.curve = curve; gtrShape.oversample = '2x';
    gtrPost.gain.value = { clean: 1.5, crunch: 0.7, heavy: 0.42 }[settings.gtrSound] || 1.5;
  }
  function applySens() { if (tracker) tracker.sens = Math.pow(4, (settings.sens - 50) / 50); }

  function openMic() {
    closeMic();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('no mic support'));
    var aec = !settings.headphones && !calibrating;
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: aec, noiseSuppression: false, autoGainControl: false, channelCount: 1 } })
      .then(function (stream) {
        micStream = stream;
        micNode = ctx.createMediaStreamSource(stream);
        micNode.connect(worklet);
        micOn = true;
      });
  }
  function closeMic() {
    if (micNode) { try { micNode.disconnect(); } catch (e) {} micNode = null; }
    if (micStream) { micStream.getTracks().forEach(function (t) { t.stop(); }); micStream = null; }
    micOn = false;
  }

  // ---------- playing one drum hit ----------
  var beatEvents = [];   // for the lights: {t, barBeat}
  function hit(code, t, vel, raw) {
    if (!kit || !kit[code]) return;
    if (!raw) { t += (Math.random() - 0.5) * 0.006; vel *= 0.9 + Math.random() * 0.2; }
    if (t < ctx.currentTime) t = ctx.currentTime;
    if (vel > 1) vel = 1;
    var src = ctx.createBufferSource(); src.buffer = kit[code];
    var g = ctx.createGain(); g.gain.value = vel * vel * DrumKit.MIX[code];
    src.connect(g); g.connect(drumBus); src.start(t);
    if (code === 'H' && openHat) { openHat.gain.setTargetAtTime(0, t, 0.012); openHat = null; }
    if (code === 'O') openHat = g;
    // our own sound comes back through the mic: tell the listener to ignore it
    if (!settings.headphones && !settings.muteInt && !calibrating) tracker.maskAt(t + L());
    if (midiOut) {
      var ts = performance.now() + (t - ctx.currentTime + outLat()) * 1000, n = DrumKit.MIDI[code];
      try { midiOut.send([0x99, n, Math.max(1, Math.round(vel * 127))], ts); midiOut.send([0x89, n, 0], ts + 90); } catch (e) {}
    }
  }

  // ---------- the bass player ----------
  var bassLog = [];
  function bassNote(n, t, dur, vel) {
    if (settings.bassHigh) n += 12;
    if (t < ctx.currentTime) t = ctx.currentTime;
    var f = 440 * Math.pow(2, (n - 69) / 12);
    var saw = ctx.createOscillator(); saw.type = 'sawtooth'; saw.frequency.value = f;
    var sub = ctx.createOscillator(); sub.type = 'sine'; sub.frequency.value = f;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.2;
    lp.frequency.setValueAtTime(1500, t); lp.frequency.exponentialRampToValueAtTime(420, t + 0.18);
    var g = ctx.createGain(), sg = ctx.createGain(), end = t + Math.max(0.08, dur);
    sg.gain.value = 0.9;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel * 0.5, t + 0.008);
    g.gain.exponentialRampToValueAtTime(vel * 0.3, end);
    g.gain.exponentialRampToValueAtTime(0.0001, end + 0.06);
    saw.connect(lp); lp.connect(g); sub.connect(sg); sg.connect(g); g.connect(bassBus);
    saw.start(t); sub.start(t); saw.stop(end + 0.1); sub.stop(end + 0.1);
    if (!settings.headphones && !settings.muteInt) tracker.maskAt(t + L());
    if (midiOut) {
      var ts = performance.now() + (t - ctx.currentTime + outLat()) * 1000;
      try { midiOut.send([0x91, n, Math.round(60 + vel * 60)], ts); midiOut.send([0x81, n, 0], ts + dur * 1000); } catch (e) {}
    }
    bassLog.push(n); if (bassLog.length > 400) bassLog.shift();
  }
  function bassBase(chord) { return 28 + ((chord % 12) - 4 + 12) % 12; }      // E1 .. Eb2
  function playBass(t, idx, scale) {
    var st = S.style, line = st.bass && st.bass[S.level];
    if (!line || !settings.bass) return;
    var ch = line[idx];
    if (ch === '.') return;
    var chord = chords.chordAt(S.beatCount, S.step < st.div / 2, st.bpb);
    if (chord < 0) return;
    var base = bassBase(chord), n = base;
    if (ch === '8') n = base + 12;
    else if (ch === '5') n = base + 7;
    else if (ch === '3') n = base + (chord >= 12 ? 3 : 4);
    else if (ch === '7') n = base + 10;
    else if (ch === 'a') {
      var next = chords.chordAt(S.beatCount + 1, true, st.bpb);
      n = (next >= 0 && next % 12 !== chord % 12) ? bassBase(next) - 1 : base + 7;
    }
    var steps = 1;
    while (steps < line.length && line[(idx + steps) % line.length] === '.') steps++;
    bassNote(n, t, steps * (S.period / st.div) * st.bassGate, 0.8 * scale);
  }

  // ---------- the electric (rhythm) guitar ----------
  // Each string is a plucked-string model, rendered once per note and reused.
  var plucks = {}, gtrLog = [];
  function pluckBuffer(n) {
    if (plucks[n]) return plucks[n];
    var sr = ctx.sampleRate, f = 440 * Math.pow(2, (n - 69) / 12), N = Math.round(sr / f), len = Math.floor(sr * 2.2);
    var buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), line = new Float32Array(N), i, prev = 0;
    for (i = 0; i < N; i++) { var w = Math.random() * 2 - 1; prev = 0.5 * w + 0.5 * prev; line[i] = prev; }   // a slightly soft pick
    var p = 0, last = 0, damp = 0.9985 - 0.00002 * Math.max(0, n - 40);
    for (i = 0; i < len; i++) {
      var v = line[p]; d[i] = v;
      line[p] = 0.5 * (v + last) * damp; last = v;
      if (++p >= N) p = 0;
    }
    return (plucks[n] = buf);
  }
  function strum(chord, t, dur, vel, kind) {
    var r = chord % 12, root = 40 + (r - 4 + 12) % 12, third = chord >= 12 ? 3 : 4, notes;
    if (settings.gtrSound === 'clean') notes = [root, root + 7, root + 12, root + 12 + third, root + 19];
    else notes = [root, root + 7, root + 12];                       // power chord: stays clear through overdrive
    if (kind === 'u') notes = notes.slice(-3).reverse();
    if (kind === 'm') { notes = notes.slice(0, 3); dur = 0.07; }
    if (t < ctx.currentTime) t = ctx.currentTime;
    var g = ctx.createGain(), end = t + Math.max(0.06, dur);
    g.gain.setValueAtTime(vel * 0.5, t);
    g.gain.setValueAtTime(vel * 0.5, end);
    g.gain.exponentialRampToValueAtTime(0.0001, end + (kind === 'm' ? 0.03 : 0.09));
    g.connect(gtrIn);
    notes.forEach(function (n, i) {
      var src = ctx.createBufferSource(); src.buffer = pluckBuffer(n);
      src.connect(g); src.start(t + i * 0.011); src.stop(end + 0.2);
      if (midiOut) {
        var ts = performance.now() + (t - ctx.currentTime + outLat()) * 1000 + i * 11;
        try { midiOut.send([0x92, n, Math.round(45 + vel * 60)], ts); midiOut.send([0x82, n, 0], ts + dur * 1000); } catch (e) {}
      }
    });
    if (!settings.headphones && !settings.muteInt) tracker.maskAt(t + L());
    gtrLog.push(root); if (gtrLog.length > 400) gtrLog.shift();
  }
  function playGtr(t, idx, scale) {
    var st = S.style, line = st.gtr && st.gtr[S.level];
    if (!line || !settings.gtr) return;
    var ch = line[idx];
    if (ch === '.') return;
    var chord = chords.chordAt(S.beatCount, S.step < st.div / 2, st.bpb);
    if (chord < 0) return;
    var steps = 1;
    while (steps < line.length && line[(idx + steps) % line.length] === '.') steps++;
    var vel = (ch === 'X' ? 1 : ch === 'o' ? 0.55 : ch === 'u' ? 0.6 : ch === 'm' ? 0.65 : 0.8) * scale;
    strum(chord, t, steps * (S.period / st.div) * st.gtrGate, vel, ch === 'u' || ch === 'm' ? ch : 'd');
  }

  // ---------- the lead guitar ----------
  // Improvises short phrases from the pentatonic scale of whatever chord is being played.
  var leadLast = 71, leadLog = [];
  function leadNote(n, t, dur, vel) {
    if (t < ctx.currentTime) t = ctx.currentTime;
    var f = 440 * Math.pow(2, (n - 69) / 12), end = t + Math.max(0.08, dur);
    var a = ctx.createOscillator(), b = ctx.createOscillator(); a.type = 'sawtooth'; b.type = 'square';
    a.frequency.value = f; b.frequency.value = f; b.detune.value = 6;
    [a, b].forEach(function (o) {               // slide up into the note
      o.detune.setValueAtTime(o.detune.value - 45, t); o.detune.linearRampToValueAtTime(o === b ? 6 : 0, t + 0.07);
    });
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.Q.value = 2.5;
    var sh = ctx.createWaveShaper(), c = new Float32Array(256);
    for (var i = 0; i < 256; i++) c[i] = Math.tanh(4 * (i / 127.5 - 1));
    sh.curve = c;
    var bg = ctx.createGain(); bg.gain.value = 0.4;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel * 0.22, t + 0.012);
    g.gain.setValueAtTime(vel * 0.2, end);
    g.gain.exponentialRampToValueAtTime(0.0001, end + 0.1);
    a.connect(lp); b.connect(bg); bg.connect(lp); lp.connect(sh); sh.connect(g); g.connect(leadBus);
    if (dur > 0.35) {                           // vibrato on held notes
      var lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = 5.6; depth.gain.setValueAtTime(0, t + 0.2); depth.gain.linearRampToValueAtTime(22, t + 0.5);
      lfo.connect(depth); depth.connect(a.detune); depth.connect(b.detune); lfo.start(t); lfo.stop(end + 0.2);
    }
    a.start(t); b.start(t); a.stop(end + 0.2); b.stop(end + 0.2);
    if (!settings.headphones && !settings.muteInt) tracker.maskAt(t + L());
    if (midiOut) {
      var ts = performance.now() + (t - ctx.currentTime + outLat()) * 1000;
      try { midiOut.send([0x93, n, Math.round(60 + vel * 50)], ts); midiOut.send([0x83, n, 0], ts + dur * 1000); } catch (e) {}
    }
    leadLog.push(n); if (leadLog.length > 400) leadLog.shift();
  }
  var LEAD_BEATS = { 4: ['x...', 'x...', 'x.x.', 'x.x.', 'x..x', '..x.', 'x.xx', '....'], 3: ['x..', 'x..', 'x.x', 'x.x', '..x', 'xxx', '...'] };
  // Decide what the lead does in the bar that is starting: a list of {steps, move, strong} by step.
  function planLead() {
    var st = S.style; S.leadBar = null;
    if (!settings.lead || st.click || !st.bass) return;
    var n = S.barNum, amt = settings.leadAmount, play;
    if (amt === 'lots') play = S.level > 0 || n % 2 === 1;
    else if (amt === 'some') play = n % 2 === 1 && (S.level > 0 || n % 4 === 3);
    else play = n % 4 === 3 && S.level > 0;
    if (!play || S.fill && S.fillStart === 0) return;
    var total = st.bpb * st.div, bar = new Array(total), startBeat = amt === 'lots' || st.bpb < 3 ? 0 : Math.floor(Math.random() * 2);
    var opts = LEAD_BEATS[st.div], lastIdx = -1;
    for (var b = startBeat; b < st.bpb; b++) {
      var pat = b === st.bpb - 1 ? (st.div === 4 ? 'x...' : 'x..') : opts[Math.floor(Math.random() * opts.length)];
      for (var s = 0; s < st.div; s++) {
        if (pat[s] !== 'x') continue;
        var idx = b * st.div + s;
        if (lastIdx >= 0) bar[lastIdx].steps = idx - lastIdx;
        bar[idx] = { steps: total - idx, move: [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)], strong: s === 0 && (b === 0 || b === st.bpb - 1) };
        lastIdx = idx;
      }
    }
    S.leadBar = bar;
  }
  function playLead(t, idx, scale) {
    var ev = S.leadBar && S.leadBar[idx];
    if (!ev) return;
    var st = S.style, chord = chords.chordAt(S.beatCount, S.step < st.div / 2, st.bpb);
    if (chord < 0) return;
    var r = chord % 12, minor = chord >= 12, tones = ev.strong ? (minor ? [0, 3, 7] : [0, 4, 7]) : (minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]);
    var list = [], n;
    for (n = 62; n <= 81; n++) if (tones.indexOf(((n - r) % 12 + 12) % 12) >= 0) list.push(n);
    // nearest scale note to where we were, then step up or down (pulled back toward the middle)
    var at = 0;
    for (var i = 1; i < list.length; i++) if (Math.abs(list[i] - leadLast) < Math.abs(list[at] - leadLast)) at = i;
    var move = ev.strong ? 0 : ev.move;
    if (leadLast > 77 && move > 0) move = -move; if (leadLast < 65 && move < 0) move = -move;
    at = Math.max(0, Math.min(list.length - 1, at + move));
    leadLast = list[at];
    leadNote(leadLast, t, ev.steps * (S.period / st.div) * 0.92, (ev.strong ? 0.9 : 0.75) * scale);
  }

  // ---------- the keyboard player ----------
  var keysLog = [];
  function keyNote(n, t, dur, vel) {
    if (t < ctx.currentTime) t = ctx.currentTime;
    var f = 440 * Math.pow(2, (n - 69) / 12), end = t + Math.max(0.09, dur), snd = settings.keysSound;
    var g = ctx.createGain(); g.connect(keysBus);
    function osc(type, freq, level, detune) {
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type; o.frequency.value = freq; if (detune) o.detune.value = detune;
      og.gain.value = level; o.connect(og); o.start(t); o.stop(end + 0.5);
      return og;
    }
    g.gain.setValueAtTime(0.0001, t);
    if (snd === 'organ') {
      osc('sine', f, 0.5).connect(g); osc('sine', f * 2, 0.3).connect(g); osc('sine', f * 3, 0.15).connect(g);
      g.gain.exponentialRampToValueAtTime(vel * 0.22, t + 0.012);
      g.gain.setValueAtTime(vel * 0.22, end);
      g.gain.exponentialRampToValueAtTime(0.0001, end + 0.06);
    } else if (snd === 'pad') {
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1300; lp.connect(g);
      osc('sawtooth', f, 0.4, -7).connect(lp); osc('sawtooth', f, 0.4, 7).connect(lp);
      g.gain.exponentialRampToValueAtTime(vel * 0.2, t + 0.12);
      g.gain.setValueAtTime(vel * 0.2, end);
      g.gain.exponentialRampToValueAtTime(0.0001, end + 0.35);
    } else {                                   // electric piano: bright tap, then a bell-like decay
      osc('sine', f, 0.7).connect(g); osc('sine', f * 2, 0.16).connect(g);
      var tine = osc('triangle', f * 4, 0.12); tine.gain.setValueAtTime(0.12, t); tine.gain.exponentialRampToValueAtTime(0.001, t + 0.12); tine.connect(g);
      g.gain.exponentialRampToValueAtTime(vel * 0.3, t + 0.006);
      g.gain.exponentialRampToValueAtTime(vel * 0.3 * Math.max(0.12, Math.exp(-(end - t) / 0.9)), end);
      g.gain.exponentialRampToValueAtTime(0.0001, end + 0.14);
    }
    if (midiOut) {
      var ts = performance.now() + (t - ctx.currentTime + outLat()) * 1000;
      try { midiOut.send([0x90, n, Math.round(50 + vel * 60)], ts); midiOut.send([0x80, n, 0], ts + dur * 1000); } catch (e) {}
    }
    keysLog.push(n); if (keysLog.length > 600) keysLog.shift();
  }
  // put a note name into the octave from G3 up, so chords move smoothly from one to the next
  function keyPitch(pc) { return 55 + ((pc % 12) - 7 + 12) % 12; }
  function keyChord(chord, t, dur, vel) {
    var r = chord % 12;
    [r, r + (chord >= 12 ? 3 : 4), r + 7].forEach(function (pc) { keyNote(keyPitch(pc), t, dur, vel); });
    if (!settings.headphones && !settings.muteInt) tracker.maskAt(t + L());
  }
  function playKeys(t, idx, scale) {
    var st = S.style, line = st.keys && st.keys[S.level];
    if (!line || !settings.keys) return;
    var ch = line[idx];
    if (ch === '.') return;
    var chord = chords.chordAt(S.beatCount, S.step < st.div / 2, st.bpb);
    if (chord < 0) return;
    var steps = 1;
    while (steps < line.length && line[(idx + steps) % line.length] === '.') steps++;
    var dur = steps * (S.period / st.div) * st.keysGate, r = chord % 12;
    if (ch === 'x' || ch === 'X' || ch === 'o') keyChord(chord, t, dur, (ch === 'X' ? 0.95 : ch === 'o' ? 0.55 : 0.78) * scale);
    else {
      var n = ch === '1' ? keyPitch(r) : ch === '3' ? keyPitch(r + (chord >= 12 ? 3 : 4)) : ch === '5' ? keyPitch(r + 7) : keyPitch(r) + 12;
      keyNote(n, t, Math.max(dur, S.period * 0.9), 0.75 * scale);
    }
  }

  // ---------- the drummer ----------
  var S = { state: 'idle', period: 0.5, beatTime: 0, step: 0, barBeat: 0, barNum: 0, style: styleById(settings.style),
    pendingStyle: null, level: 1, pendingLevel: null, queuedLevel: null, fill: null, fillStart: 0, crash: false, nextCrash: false,
    ending: false, refLevel: null, dyn: 1, playedBars: 0, beatCount: 0, locked: false, countIn: false };
  var VEL = { X: 1, x: 0.8, o: 0.52, g: 0.3 };
  var FILLS = {
    4: { 1: ['SSSS', 'SS11', '1123', 'S.SS', '..SS', '1.23'], 2: ['SSSS1122', 'S.SS1133', 'SS112233', 'S..S.SSS', '1.112.33'] },
    3: { 1: ['SSS', '123', 'S.S'], 2: ['SSS123', 'S.S113', '111333'] }
  };
  function makeFill(div, beats, level) {
    var set = FILLS[div][beats], pat = set[Math.floor(Math.random() * set.length)], out = [];
    if (level === 0) pat = beats === 1 ? (div === 4 ? '..SS' : 'S.S') : (div === 4 ? '....S.SS' : '...S.S');
    for (var i = 0; i < pat.length; i++) {
      var hits = [], v = (0.6 + 0.4 * i / (pat.length - 1)) * (level === 0 ? 0.65 : 1);
      if (pat[i] !== '.') hits.push([pat[i], v]);
      if (i % div === 0 && level > 0) hits.push(['K', 0.75]);
      out.push(hits);
    }
    return out;
  }

  function setState(s) { S.state = s; refreshUI(); }

  function planBar() {
    if (S.pendingStyle) { S.style = S.pendingStyle; S.pendingStyle = null; paintStyles(); buildDots(); }
    var st = S.style;
    S.crash = S.nextCrash; S.nextCrash = false; S.fill = null; S.leadBar = null;
    if (S.queuedLevel != null) { S.level = S.queuedLevel; S.queuedLevel = null; }
    if (st.click) return;
    var n = S.barNum + 1, per = settings.fills === 'lots' ? 2 : settings.fills === 'some' ? 4 : 0;
    if (st.bpb <= 2) per *= 2;
    var beats = 0;
    if (per && n % per === 0) beats = (n % (per * 2) === 0 && st.bpb > 2) ? 2 : 1;
    if (S.pendingLevel != null && S.pendingLevel !== S.level) {
      S.queuedLevel = S.pendingLevel;
      if (S.pendingLevel > S.level) { S.nextCrash = true; if (!beats && per) beats = 1; }
    }
    S.pendingLevel = null;
    if (beats) {
      S.fill = makeFill(st.div, beats, S.level);
      S.fillStart = (st.bpb - beats) * st.div;
      S.nextCrash = true;
    }
    planLead();
  }

  function doStep(t) {
    var st = S.style, idx = S.barBeat * st.div + S.step;
    if (S.step === 0) beatEvents.push({ t: t + outLat(), barBeat: S.barBeat });
    if (S.state === 'entering') {
      if (S.barBeat === st.bpb - 1 && S.pickup) { S.pickup[S.step].forEach(function (h) { hit(h[0], t, h[1] * 0.9); }); }
      else if (S.step === 0 && (st.click || S.countIn)) hit(S.countIn && S.barBeat === 0 ? 'L' : 'l', t, 0.8, true);
      return;
    }
    if (S.ending) {
      if (S.step === 0) {
        hit('K', t, 0.9); if (!st.click) hit('C', t, 0.85);
        var last = chords.chordAt(S.beatCount, true, st.bpb);
        if (settings.bass && st.bass && last >= 0) bassNote(bassBase(last), t, S.period * 1.5, 0.8);
        if (settings.keys && st.keys && last >= 0) keyChord(last, t, S.period * 2, 0.8);
        if (settings.gtr && st.gtr && last >= 0) strum(last, t, S.period * 2, 0.85, 'd');
        finishEnding();
      }
      return;
    }
    var scale = [0.74, 0.9, 1][S.level];
    var crashNow = S.crash && idx === 0 && !st.click;
    if (crashNow) hit('C', t, 0.9 * scale);
    playBass(t, idx, scale);
    playKeys(t, idx, scale);
    playGtr(t, idx, scale);
    playLead(t, idx, scale);
    if (S.fill && idx >= S.fillStart) {
      S.fill[idx - S.fillStart].forEach(function (h) { hit(h[0], t, h[1] * scale); });
      return;
    }
    var pat = st.levels[S.level];
    for (var lane in pat) {
      var ch = pat[lane][idx];
      if (ch === '.') continue;
      if (crashNow && (lane === 'H' || lane === 'O' || lane === 'D')) continue;
      var code = lane === 'L' ? (ch === 'X' ? 'L' : 'l') : lane;
      hit(code, t, VEL[ch] * scale);
    }
  }

  function advanceBeat() {
    var st = S.style;
    S.barBeat++; S.beatCount++;
    if (S.barBeat >= st.bpb) {
      S.barBeat = 0;
      if (S.state === 'entering') { S.barNum = 0; S.playedBars = 0; S.crash = false; S.nextCrash = !!S.pickup; setState('playing'); }
      else { S.barNum++; S.playedBars++; }
      planBar();
    }
  }

  function schedTick() {
    if (!ctx || (S.state !== 'entering' && S.state !== 'playing')) return;
    var now = ctx.currentTime, lat = L();
    for (var guard = 0; guard < 64; guard++) {
      var st = S.style;
      var tStep = S.beatTime + (S.step / st.div) * S.period;
      if (st.swing && (S.step & 1)) tStep += st.swing * S.period / st.div;
      var tOut = tStep - lat;
      if (tOut > now + 0.12) break;
      if (tOut > now - 0.05) doStep(Math.max(tOut, now + 0.003));
      if (S.state !== 'entering' && S.state !== 'playing') return;
      S.step++;
      if (S.step >= S.style.div) { S.step = 0; S.beatTime += S.period; advanceBeat(); }
    }
  }

  // Start the drums from a lock: wait for the next bar line, play a pickup into it.
  function enter(lock) {
    var st = S.style;
    S.period = lock.period;
    S.refLevel = lock.level || null; S.dyn = 1; S.level = 1;
    S.pendingLevel = S.queuedLevel = null; S.ending = false; S.fill = null;
    var bar = st.bpb * S.period, D = lock.downbeatTime;
    var earliest = ctx.currentTime + L() + 0.1 + S.period;   // the pickup beat must still be ahead
    D += Math.ceil((earliest - D) / bar) * bar;
    S.beatTime = D - S.period; S.barBeat = st.bpb - 1; S.step = 0;
    S.pickup = (settings.fills !== 'none' && !st.click) ? makeFill(st.div, 1, 1) : null;
    S.locked = false; S.countIn = false;
    chords.forget();
    setState('entering');
  }
  // Start right away with beat 1 at time `down` (tracker clock).
  function startAt(period, down) {
    S.period = period; S.beatTime = down; S.barBeat = 0; S.step = 0; S.barNum = 0; S.playedBars = 0;
    S.level = 1; S.pendingLevel = S.queuedLevel = null; S.ending = false; S.fill = null; S.pickup = null;
    S.refLevel = null; S.dyn = 1; S.crash = false; S.nextCrash = false;
    S.locked = true; S.countIn = false;
    chords.forget();
    if (S.pendingStyle) { S.style = S.pendingStyle; S.pendingStyle = null; paintStyles(); }
    buildDots();
    planBar();
    setState('playing');
  }
  // Count in one bar of clicks at the tempo the player picked, then play and hold that tempo.
  function countIn(bpm) {
    S.period = 60 / bpm; S.beatTime = ctx.currentTime + L() + 0.25; S.barBeat = 0; S.step = 0; S.barNum = 0; S.playedBars = 0;
    S.level = 1; S.pendingLevel = S.queuedLevel = null; S.ending = false; S.fill = null; S.pickup = null;
    S.refLevel = null; S.dyn = 1; S.crash = false; S.nextCrash = false;
    S.locked = true; S.countIn = true;
    if (S.pendingStyle) { S.style = S.pendingStyle; S.pendingStyle = null; paintStyles(); }
    chords.forget(); buildDots();
    setState('entering');
  }
  function finishEnding() {
    S.ending = false;
    tracker.reset();
    tracker.listenFrom = tracker.head + Math.round(1.2 * tracker.fr);
    ended = performance.now();
    setState('listening');
  }
  var ended = -1e9;

  // ---------- following the player (5 times a second) ----------
  var GAINS = { tight: [0.28, 0.05], gentle: [0.12, 0.012], steady: [0, 0] };
  var refAcc = [];
  function trackTick() {
    if (!ctx || !tracker || calibrating) return;
    var st = S.style, hearing = micOn || midiInUsed;
    if (S.state === 'listening') {
      tracker.center = st.bpm;
      var lock = tracker.tickListening(st.bpb);
      if (lock) enter(lock);
      return;
    }
    if (S.state !== 'entering' && S.state !== 'playing') return;
    if (!hearing) return;
    // which beat is the chord we are hearing now on? (the chord analysis runs about a quarter second behind)
    var th = tracker.now() - 0.3 - S.beatTime, hb = Math.floor(th / S.period), fr = th / S.period - hb;
    chords.vote(S.beatCount + hb, fr * fr + 0.05);
    var gains = S.locked ? GAINS.steady : (GAINS[settings.follow] || GAINS.tight);
    if (gains[0]) {
      var pe = tracker.phaseError(S.period, S.beatTime);
      // on speakers only clear, strong onsets count: the edges of our own masked drum hits are not the player
      if (pe.conf > (settings.headphones ? 0.25 : 0.5)) {
        S.beatTime += gains[0] * pe.conf * pe.e;
        S.period = Math.min(1.5, Math.max(0.25, S.period + gains[1] * pe.conf * pe.e));
      }
    }
    if (S.state !== 'playing' || !micOn) return;
    // learn how loud the player is if we were started by tapping
    if (S.refLevel == null) {
      refAcc.push(tracker.level);
      if (refAcc.length >= 20) { refAcc.sort(function (a, b) { return a - b; }); S.refLevel = Math.max(refAcc[12], 0.002); refAcc = []; }
      return;
    }
    var r = tracker.level / S.refLevel;
    S.dyn += 0.2 * (r - S.dyn);
    if (settings.dynamics && !st.click) {
      var want = S.level;
      if (S.level === 0 && S.dyn > 0.7) want = 1;
      else if (S.level === 2 && S.dyn < 1.25) want = 1;
      else if (S.level === 1 && S.dyn < 0.5) want = 0;
      else if (S.level === 1 && S.dyn > 1.6) want = 2;
      S.pendingLevel = want !== S.level ? want : null;
    }
    if (settings.autoStop && !S.locked && !S.ending && S.playedBars >= 1) {
      var silent = tracker.sinceOnset() > Math.max(1.8, (st.bpb + 1) * S.period);
      if (silent && S.dyn < (settings.headphones ? 0.6 : 0.3)) S.ending = true;
    }
  }

  // ---------- controls ----------
  var calibrating = false, wake = null;
  function note(msg) { var n = $('note'); n.hidden = !msg; n.textContent = msg || ''; }

  function start() {
    note('');
    return ensureAudio().then(function () {
      return openMic().catch(function () {
        note(midiIn ? 'No microphone, so the drummer is following your MIDI notes.' :
          'The microphone is blocked or missing. Allow it in your browser, or use Tap tempo below.');
      });
    }).then(function () {
      tracker.reset();
      setState('listening');
      if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wake = w; }).catch(function () {});
    }).catch(function (e) { note('Sound could not start in this browser. Try Chrome, Edge or Safari. (' + e.message + ')'); });
  }
  function stop() {
    closeMic(); S.locked = false;
    setState('idle');
    if (wake) { try { wake.release(); } catch (e) {} wake = null; }
  }
  $('startBtn').onclick = function () { if (S.state === 'idle') start(); else stop(); };

  $('halfBtn').onclick = function () { if (isRunning()) { S.period = Math.min(1.5, S.period * 2); chords.forget(); if (S.locked) setBpm(60 / S.period, true); } };
  $('dblBtn').onclick = function () { if (isRunning()) { S.period = Math.max(0.25, S.period / 2); chords.forget(); if (S.locked) setBpm(60 / S.period, true); } };
  $('flipBtn').onclick = function () { if (isRunning()) { S.beatTime += S.period / 2; chords.forget(); } };
  $('oneBtn').onclick = function () {
    if (S.state !== 'playing') return;
    var n = Math.round((handsNow() - S.beatTime) / S.period);     // which beat was tapped, relative to the next one to play
    var bpb = S.style.bpb;
    S.barBeat = (((-n) % bpb) + bpb) % bpb;
    chords.forget();
    S.barNum = 0; S.fill = null; S.crash = S.barBeat === 0 && S.step === 0;
    S.nextCrash = !S.crash && S.barBeat !== 0;
  };
  function isRunning() { return S.state === 'playing' || S.state === 'entering'; }

  // tap tempo
  var taps = [];
  function tap() {
    var pad = $('tapBtn');
    pad.classList.add('hit'); setTimeout(function () { pad.classList.remove('hit'); }, 90);
    if (!audioReady) { ensureAudio().then(function () { if (S.state === 'idle') setState('listening'); }); pad.textContent = 'Tap'; return; }
    if (ctx.state !== 'running' || !kit) { ctx.resume(); return; }
    if (S.state === 'idle') setState('listening');
    var t = handsNow();
    if (taps.length && t - taps[taps.length - 1] > 2) taps = [];
    taps.push(t);
    if (!isRunning()) hit('l', ctx.currentTime, 0.6, true);
    pad.textContent = taps.length < 4 ? String(taps.length) : 'Tap';
    if (taps.length >= 4) {
      var k = taps.length, per = (taps[k - 1] - taps[k - 4]) / 3;
      if (per >= 0.25 && per <= 1.5) { setBpm(60 / per, true); startAt(per, taps[k - 1] + per); }
      taps = [];
    }
  }
  $('tapBtn').addEventListener('pointerdown', function (e) { e.preventDefault(); tap(); });

  // pick a tempo
  function setBpm(v, quiet) {
    v = Math.max(40, Math.min(220, Math.round(v) || 100));
    settings.bpm = v; save();
    $('bpmPick').value = v; $('bpmSlide').value = v;
    if (!quiet && S.locked && isRunning()) S.period = 60 / v;
  }
  $('bpmDown').onclick = function () { setBpm(settings.bpm - 1); };
  $('bpmUp').onclick = function () { setBpm(settings.bpm + 1); };
  $('bpmSlide').addEventListener('input', function () { setBpm(+$('bpmSlide').value); });
  $('bpmPick').addEventListener('change', function () { setBpm(+$('bpmPick').value); });
  $('goBtn').onclick = function () {
    note('');
    ensureAudio().then(function () {
      if (micOn) return;
      return openMic().catch(function () {
        note('No microphone, so the drums will keep time but the bass and keyboard cannot hear your chords.');
      });
    }).then(function () {
      countIn(settings.bpm);
      if (navigator.wakeLock && !wake) navigator.wakeLock.request('screen').then(function (w) { wake = w; }).catch(function () {});
    }).catch(function (e) { note('Sound could not start in this browser. (' + e.message + ')'); });
  };

  // style chips
  function paintStyles() {
    var box = $('styles');
    Array.prototype.forEach.call(box.children, function (b) {
      b.classList.toggle('sel', b.dataset.id === S.style.id && !S.pendingStyle);
      b.classList.toggle('next', !!S.pendingStyle && b.dataset.id === S.pendingStyle.id);
    });
  }
  DRUM_STYLES.forEach(function (st) {
    var b = document.createElement('button');
    b.className = 'chip'; b.textContent = st.name; b.dataset.id = st.id;
    b.onclick = function () {
      settings.style = st.id; save();
      if (isRunning()) S.pendingStyle = st.id === S.style.id ? null : st;
      else { S.style = st; S.pendingStyle = null; buildDots(); }
      paintStyles();
    };
    $('styles').appendChild(b);
  });

  function buildDots() {
    var d = $('dots'); d.innerHTML = '';
    for (var i = 0; i < S.style.bpb; i++) d.appendChild(document.createElement('i'));
  }

  // simple settings
  Object.keys(DrumKit.KITS).forEach(function (id) {
    var o = document.createElement('option'); o.value = id; o.textContent = DrumKit.KITS[id].name; $('kit').appendChild(o);
  });
  function bind(id, key, onChange, isCheck) {
    var el = $(id);
    if (isCheck) el.checked = !!settings[key]; else el.value = settings[key];
    el.addEventListener(isCheck || el.tagName === 'SELECT' ? 'change' : 'input', function () {
      settings[key] = isCheck ? el.checked : (el.type === 'range' ? +el.value : el.value);
      save(); if (onChange) onChange();
    });
  }
  bind('kit', 'kit', function () { if (ctx) loadKit(settings.kit); });
  bind('vol', 'vol', applyVol);
  bind('follow', 'follow');
  bind('fills', 'fills');
  bind('dynamics', 'dynamics', function () { if (!settings.dynamics) S.pendingLevel = S.level === 1 ? null : 1; }, true);
  bind('autoStop', 'autoStop', null, true);
  bind('headphones', 'headphones', function () { applyRef(); if (micOn) openMic().catch(function () {}); }, true);
  bind('sens', 'sens', applySens);
  bind('muteInt', 'muteInt', applyVol, true);
  bind('bass', 'bass', null, true);
  bind('bassVol', 'bassVol', applyVol);
  bind('bassHigh', 'bassHigh', null, true);
  bind('keys', 'keys', null, true);
  bind('keysVol', 'keysVol', applyVol);
  bind('keysSound', 'keysSound');
  bind('gtr', 'gtr', null, true);
  bind('gtrVol', 'gtrVol', applyVol);
  bind('gtrSound', 'gtrSound', applyGtrSound);
  bind('lead', 'lead', null, true);
  bind('leadVol', 'leadVol', applyVol);
  bind('leadAmount', 'leadAmount');
  setBpm(settings.bpm, true);

  function paintLat() {
    var ms = Math.round(L() * 1000);
    $('lat').value = ms;
    $('latVal').textContent = ms + ' ms' + (settings.latencyMs == null ? ' (auto)' : '');
    applyRef();
  }
  $('lat').addEventListener('input', function () { settings.latencyMs = +$('lat').value; save(); paintLat(); });

  // Measure the speaker-to-microphone delay with a few clicks.
  $('calBtn').onclick = function () {
    if (calibrating) return;
    var btn = $('calBtn'), wasState = S.state, heard = [], clicks = [];
    note('');
    ensureAudio().then(function () {
      calibrating = true; btn.disabled = true; btn.textContent = 'Listening for clicks…';
      if (isRunning()) setState('listening');
      return openMic();
    }).then(function () {
      tracker.onOnset = function (t) { heard.push(t); };
      var t0 = ctx.currentTime + 1.3;
      for (var i = 0; i < 8; i++) { clicks.push(t0 + i * 0.37); hit('L', t0 + i * 0.37, 1, true); }
      return new Promise(function (res) { setTimeout(res, 1300 + 8 * 370 + 500); });
    }).then(function () {
      var ds = [];
      clicks.forEach(function (c) {
        var f = heard.filter(function (h) { return h > c && h < c + 0.36; })[0];
        if (f) ds.push(f - c);
      });
      ds.sort(function (a, b) { return a - b; });
      if (ds.length >= 4 && ds[ds.length - 2] - ds[1] < 0.06) {
        settings.latencyMs = Math.round(ds[Math.floor(ds.length / 2)] * 1000); save();
        note('Timing set to ' + settings.latencyMs + ' ms.');
      } else {
        note('Could not hear the clicks clearly. Take headphones off, turn the volume up, and try again, or set Timing by ear.');
      }
    }).catch(function () {
      note('Measuring needs the microphone. Allow it in your browser and try again.');
    }).then(function () {
      if (tracker) tracker.onOnset = null;
      calibrating = false; btn.disabled = false; btn.textContent = 'Measure timing';
      paintLat();
      if (!ctx) return;
      if (wasState === 'idle') closeMic(); else openMic().catch(function () {});
      if (tracker) tracker.reset();
    });
  };

  // ---------- MIDI ----------
  $('midiBtn').onclick = function () {
    if (!navigator.requestMIDIAccess) { note('This browser has no MIDI support. Chrome or Edge on a computer or Android works.'); return; }
    navigator.requestMIDIAccess().then(function (m) {
      midi = m; $('midiBtn').hidden = true; $('midiBox').hidden = false;
      fillMidi(); m.onstatechange = fillMidi;
    }).catch(function () { note('MIDI was not allowed.'); });
  };
  function fillMidi() {
    [['midiIn', midi.inputs, 'Nothing (use the microphone)'], ['midiOut', midi.outputs, 'Nothing (built-in drums only)']].forEach(function (x) {
      var sel = $(x[0]), cur = sel.value;
      sel.innerHTML = '';
      var none = document.createElement('option'); none.value = ''; none.textContent = x[2]; sel.appendChild(none);
      x[1].forEach(function (port) {
        var o = document.createElement('option'); o.value = port.id; o.textContent = port.name || port.id; sel.appendChild(o);
      });
      sel.value = cur; if (sel.value !== cur) sel.value = '';
    });
  }
  $('midiIn').onchange = function () {
    if (midiIn) midiIn.onmidimessage = null;
    midiIn = midi.inputs.get($('midiIn').value) || null; midiInUsed = !!midiIn;
    if (!midiIn) return;
    midiIn.onmidimessage = function (e) {
      if (!ctx || !tracker || (e.data[0] & 0xf0) !== 0x90 || !e.data[2]) return;
      var age = Math.max(0, (performance.now() - e.timeStamp) / 1000);
      tracker.addImpulse(handsNow() - age, 0.4 + 0.6 * e.data[2] / 127);
      chords.addNote(e.data[1], e.data[2] / 127);
    };
  };
  $('midiOut').onchange = function () { midiOut = midi.outputs.get($('midiOut').value) || null; };

  // ---------- screen ----------
  var lastBpm = '';
  function refreshUI() {
    var b = $('startBtn'), idle = S.state === 'idle';
    b.textContent = idle ? 'Start listening' : 'Stop';
    b.classList.toggle('stop', !idle);
    $('ring').classList.toggle('live', isRunning());
    $('ring').classList.toggle('listening', S.state === 'listening');
    ['halfBtn', 'dblBtn', 'flipBtn'].forEach(function (id) { $(id).disabled = !isRunning(); });
    $('oneBtn').disabled = S.state !== 'playing';
    if (!isRunning()) Array.prototype.forEach.call($('dots').children, function (d) { d.className = ''; });
  }
  var glow = 0;
  function frame() {
    requestAnimationFrame(frame);
    var status = 'Tap Start, then just play.', bpm = '--';
    if (ctx && tracker) {
      var now = ctx.currentTime;
      while (beatEvents.length && beatEvents[0].t <= now) {
        var ev = beatEvents.shift();
        if (now - ev.t < 0.2) {
          glow = ev.barBeat === 0 ? 1 : 0.6;
          Array.prototype.forEach.call($('dots').children, function (d, i) { d.className = i === ev.barBeat ? (i === 0 ? 'on first' : 'on') : ''; });
        }
      }
      if (S.state === 'listening') {
        if (tracker.onsetFlag) { tracker.onsetFlag = false; glow = Math.max(glow, 0.35); }
        if (tracker.activityStart !== null && tracker.tentative) { bpm = String(Math.round(tracker.tentative.bpm)); status = 'Feeling your groove…'; }
        else if (performance.now() - ended < 4000) status = 'Nice. Play again whenever you like.';
        else status = micOn || midiInUsed ? 'Listening… start playing on beat 1.' : 'Tap a tempo below to start the drums.';
      } else if (S.state === 'entering') { bpm = String(Math.round(60 / S.period)); status = S.countIn ? 'Counting you in…' : 'Got it. Coming in…'; }
      else if (S.state === 'playing') {
        bpm = String(Math.round(60 / S.period));
        status = S.pendingStyle ? S.pendingStyle.name + ' at the next bar' : (S.locked ? 'Holding the tempo: ' : 'Jamming: ') + S.style.name + ['  ·  soft', '', '  ·  big'][S.level];
      }
      if (calibrating) status = 'Measuring timing…';
      var lv = micOn ? Math.min(1, Math.sqrt(tracker.level) * 2.2) : 0;
      $('meterFill').style.width = (lv * 100).toFixed(0) + '%';
    }
    var hearingNotes = isRunning() || (S.state === 'listening' && tracker && tracker.activityStart !== null);
    var cn = (hearingNotes && S.style.bass) ? ChordTracker.label(chords.cur) : '';
    if ($('chord').textContent !== cn) $('chord').textContent = cn;
    glow *= 0.9;
    $('ring').style.setProperty('--glow', glow.toFixed(3));
    if (bpm !== lastBpm) { $('bpm').textContent = bpm; lastBpm = bpm; }
    if ($('status').textContent !== status) $('status').textContent = status;
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && wake === null && S.state !== 'idle' && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wake = w; }).catch(function () {});
  });

  buildDots(); paintStyles(); paintLat(); refreshUI();
  setInterval(schedTick, 25);
  setInterval(trackTick, 200);
  requestAnimationFrame(frame);
  window.__drumShadow = { chords: chords, bassLog: bassLog, keysLog: keysLog, gtrLog: gtrLog, leadLog: leadLog, get hear() { return hearInfo; }, S: S, settings: settings, get tracker() { return tracker; }, get ctx() { return ctx; }, L: L };
})();

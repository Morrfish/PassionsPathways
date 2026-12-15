// RENAGADE: all sound is made live with the Web Audio API: original effects and
// an original minor-key soundtrack (explore, combat layer, boss theme). No music at night.
'use strict';
const AUDIO = (() => {
  let ctx = null, master, sfxBus, musicBus, muffle, noiseBuf;
  const settings = { music: 0.6, sfx: 0.9 };
  const loops = {};

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.9;
    muffle = ctx.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 20000;
    master.connect(muffle); muffle.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = settings.sfx; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    startAmbience();
    startMusic();
  }
  const now = () => ctx.currentTime;

  // ---------- building blocks ----------
  function out(pos, vol = 1) {
    // returns a node to connect a sound into; pos = {x,y,z} for 3D sounds
    const g = ctx.createGain(); g.gain.value = vol;
    if (pos) {
      const p = ctx.createPanner();
      p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 4; p.rolloffFactor = 1.2; p.maxDistance = 200;
      if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; } else p.setPosition(pos.x, pos.y, pos.z);
      g.connect(p); p.connect(sfxBus);
    } else g.connect(sfxBus);
    return g;
  }
  function noise(dest, t, dur, f0, f1, type = 'lowpass', q = 1, vol = 1, attack = 0.002) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    s.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  function tone(dest, t, dur, f0, f1, type = 'sine', vol = 1, attack = 0.005) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(10, f1), t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }

  // ---------- effects ----------
  const SFX = {
    pistol(p) { const t = now(), d = out(p, 0.8); noise(d, t, 0.25, 4000, 300, 'lowpass', 0.7, 1); tone(d, t, 0.12, 160, 50, 'sine', 0.9); noise(d, t + 0.02, 0.5, 1200, 200, 'bandpass', 0.5, 0.25, 0.02); },
    shotgun(p) { const t = now(), d = out(p, 1); noise(d, t, 0.5, 3000, 150, 'lowpass', 0.6, 1); tone(d, t, 0.25, 110, 35, 'sine', 1); noise(d, t + 0.03, 0.9, 900, 120, 'bandpass', 0.4, 0.35, 0.03); },
    rifle(p) { const t = now(), d = out(p, 0.7); noise(d, t, 0.18, 6000, 500, 'lowpass', 0.8, 1); tone(d, t, 0.08, 220, 70, 'square', 0.35); noise(d, t + 0.01, 0.35, 2000, 300, 'bandpass', 0.6, 0.2, 0.01); },
    npcShot(p) { const t = now(), d = out(p, 0.5); noise(d, t, 0.2, 3500, 300, 'lowpass', 0.7, 1); tone(d, t, 0.1, 150, 50, 'sine', 0.7); },
    empty() { const t = now(), d = out(null, 0.5); noise(d, t, 0.04, 3000, 2000, 'highpass', 2, 0.6); },
    reload(kind) {
      const t = now(), d = out(null, 0.6);
      const clicks = kind === 'shotgun' ? [0, 0.35, 0.7, 1.05, 1.4] : [0.05, 0.6, 0.95];
      clicks.forEach((c, i) => { noise(d, t + c, 0.06, 2500 + i * 300, 900, 'bandpass', 3, 0.8); tone(d, t + c, 0.05, 900, 600, 'square', 0.08); });
      if (kind === 'shotgun') { noise(d, t + 1.7, 0.12, 1800, 500, 'bandpass', 2, 0.9); noise(d, t + 1.85, 0.1, 1400, 400, 'bandpass', 2, 0.9); }
    },
    pump() { const t = now(), d = out(null, 0.6); noise(d, t + 0.12, 0.09, 1600, 500, 'bandpass', 2, 0.8); noise(d, t + 0.28, 0.08, 1300, 400, 'bandpass', 2, 0.8); },
    swap() { const t = now(), d = out(null, 0.4); noise(d, t, 0.08, 2000, 800, 'bandpass', 2, 0.6); noise(d, t + 0.15, 0.06, 2600, 1200, 'bandpass', 3, 0.6); },
    pickup() { // the "zip"
      const t = now(), d = out(null, 0.5);
      tone(d, t, 0.18, 300, 1800, 'sawtooth', 0.25, 0.01); noise(d, t, 0.18, 800, 6000, 'bandpass', 3, 0.5, 0.01);
      tone(d, t + 0.16, 0.12, 1200, 1500, 'triangle', 0.2);
    },
    step(p, vol = 0.25) { const t = now(), d = out(p, vol); noise(d, t, 0.09, 700 + Math.random() * 300, 150, 'lowpass', 1, 0.9, 0.004); },
    jumpLand() { const t = now(), d = out(null, 0.4); noise(d, t, 0.15, 500, 80, 'lowpass', 1, 1); },
    hurt() { // ear ringing + muffled world
      const t = now(), d = out(null, 0.35);
      tone(d, t, 2.2, 3900, 3800, 'sine', 0.35, 0.02);
      tone(d, t, 1.6, 5200, 5100, 'sine', 0.08, 0.02);
      muffle.frequency.cancelScheduledValues(t);
      muffle.frequency.setValueAtTime(700, t); muffle.frequency.exponentialRampToValueAtTime(20000, t + 1.8);
      noise(out(null, 0.6), t, 0.2, 400, 100, 'lowpass', 1, 1);
    },
    heal() { const t = now(), d = out(null, 0.4); [523, 659, 784].forEach((f, i) => tone(d, t + i * 0.08, 0.4, f, f, 'triangle', 0.3)); },
    groan(p, pitch = 1, len = 1.2) {
      const t = now(), d = out(p, 0.9);
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      const base = (70 + Math.random() * 40) * pitch;
      o.frequency.setValueAtTime(base, t); o.frequency.linearRampToValueAtTime(base * (0.7 + Math.random() * 0.5), t + len);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 5 + Math.random() * 6; const lg = ctx.createGain(); lg.gain.value = base * 0.08;
      lfo.connect(lg); lg.connect(o.frequency);
      const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 500 * pitch; f1.Q.value = 4;
      const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1100 * pitch; f2.Q.value = 6;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(d);
      o.start(t); lfo.start(t); o.stop(t + len + 0.1); lfo.stop(t + len + 0.1);
      noise(d, t, len * 0.8, 600 * pitch, 300, 'bandpass', 2, 0.12, 0.1);
    },
    screech(p) { this.groan(p, 2.2, 0.6); },
    zAttack(p) { const t = now(), d = out(p, 0.8); noise(d, t, 0.25, 1200, 300, 'bandpass', 1, 0.8); this.groan(p, 1.4, 0.5); },
    hitFlesh(p) { const t = now(), d = out(p, 0.6); noise(d, t, 0.12, 900, 200, 'lowpass', 2, 1); tone(d, t, 0.08, 120, 60, 'sine', 0.5); },
    zDie(p) { this.groan(p, 0.8, 1.6); const t = now(); noise(out(p, 0.5), t + 0.6, 0.3, 300, 60, 'lowpass', 1, 1); },
    crash(p, vol = 1) { const t = now(), d = out(p, vol); noise(d, t, 0.6, 2500, 200, 'lowpass', 0.5, 1); tone(d, t, 0.3, 90, 40, 'sine', 0.8); for (let i = 0; i < 5; i++) noise(d, t + 0.05 + Math.random() * 0.3, 0.15, 3000 + Math.random() * 3000, 1500, 'bandpass', 4, 0.4); },
    splat(p) { const t = now(), d = out(p, 0.8); noise(d, t, 0.3, 700, 150, 'lowpass', 1.5, 1); tone(d, t, 0.15, 80, 40, 'sine', 0.8); },
    door() { const t = now(), d = out(null, 0.5); noise(d, t, 0.15, 800, 300, 'bandpass', 2, 0.8); tone(d, t + 0.1, 0.25, 140, 90, 'square', 0.1); },
    menuMove() { const t = now(), d = out(null, 0.3); tone(d, t, 0.06, 880, 880, 'triangle', 0.3); },
    menuSelect() { const t = now(), d = out(null, 0.35); tone(d, t, 0.1, 660, 660, 'triangle', 0.3); tone(d, t + 0.08, 0.2, 990, 990, 'triangle', 0.3); },
    save() { const t = now(), d = out(null, 0.35); [392, 523, 659].forEach((f, i) => tone(d, t + i * 0.1, 0.3, f, f, 'sine', 0.3)); },
    slam(p) { const t = now(), d = out(p, 1.2); tone(d, t, 0.8, 60, 25, 'sine', 1); noise(d, t, 1.2, 1500, 60, 'lowpass', 0.5, 1); },
    roar(p) {
      const t = now(), d = out(p, 1.4);
      for (let k = 0; k < 3; k++) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; const b = 45 + k * 23;
        o.frequency.setValueAtTime(b, t); o.frequency.linearRampToValueAtTime(b * 1.5, t + 0.6); o.frequency.linearRampToValueAtTime(b * 0.8, t + 2.4);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
        o.connect(f); f.connect(g); g.connect(d); o.start(t); o.stop(t + 2.7);
      }
      noise(d, t, 2.4, 1200, 300, 'bandpass', 1, 0.5, 0.3);
    },
    thunder() { const t = now(), d = out(null, 0.7); noise(d, t, 3.5, 300, 40, 'lowpass', 0.5, 1, 0.05); },
    beacon() { const t = now(), d = out(null, 0.3); tone(d, t, 0.5, 440, 440, 'sine', 0.3); tone(d, t + 0.25, 0.6, 660, 660, 'sine', 0.25); },
  };

  // ---------- loops: engine, wind, rain ----------
  function startAmbience() {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 400; f.Q.value = 0.6;
    const g = ctx.createGain(); g.gain.value = 0.05;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13; const lg = ctx.createGain(); lg.gain.value = 250; lfo.connect(lg); lg.connect(f.frequency);
    s.connect(f); f.connect(g); g.connect(sfxBus); s.start(); lfo.start();
    loops.wind = g;
  }
  function engine(on, rpm = 0, kind = 'car') {
    if (!ctx) return;
    if (on && !loops.engine) {
      const o1 = ctx.createOscillator(); o1.type = 'sawtooth';
      const o2 = ctx.createOscillator(); o2.type = 'square';
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 3;
      const g = ctx.createGain(); g.gain.value = 0;
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(sfxBus); o1.start(); o2.start();
      const ts = ctx.createBufferSource(); ts.buffer = noiseBuf; ts.loop = true;
      const tf = ctx.createBiquadFilter(); tf.type = 'bandpass'; tf.frequency.value = 2200; tf.Q.value = 3;
      const tg = ctx.createGain(); tg.gain.value = 0; ts.connect(tf); tf.connect(tg); tg.connect(sfxBus); ts.start();
      loops.engine = { o1, o2, f, g, tg };
    }
    if (!on && loops.engine) {
      const e = loops.engine; e.g.gain.setTargetAtTime(0, now(), 0.1); e.tg.gain.setTargetAtTime(0, now(), 0.05);
      setTimeout(() => { try { e.o1.stop(); e.o2.stop(); } catch (_) {} }, 600);
      loops.engine = null;
      return;
    }
    if (on) {
      const e = loops.engine, base = { car: 38, suv: 32, moto: 55, quad: 48, semi: 24 }[kind] || 38;
      const f = base * (1 + rpm * 2.6);
      e.o1.frequency.setTargetAtTime(f, now(), 0.05); e.o2.frequency.setTargetAtTime(f * 0.5, now(), 0.05);
      e.f.frequency.setTargetAtTime(300 + rpm * 1800, now(), 0.05);
      e.g.gain.setTargetAtTime(0.12 + rpm * 0.1, now(), 0.05);
    }
  }
  function skid(amount) { if (loops.engine) loops.engine.tg.gain.setTargetAtTime(Math.min(0.25, amount * 0.3), now(), 0.05); }
  function setListener(pos, fwd) {
    if (!ctx) return;
    const L = ctx.listener;
    if (L.positionX) {
      L.positionX.value = pos.x; L.positionY.value = pos.y; L.positionZ.value = pos.z;
      L.forwardX.value = fwd.x; L.forwardY.value = fwd.y; L.forwardZ.value = fwd.z;
      L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0;
    } else { L.setPosition(pos.x, pos.y, pos.z); L.setOrientation(fwd.x, fwd.y, fwd.z, 0, 1, 0); }
  }
  function setWind(v) { if (loops.wind) loops.wind.gain.setTargetAtTime(v, now(), 1); }

  // ---------- music ----------
  // Three moods: 'explore' (slow, sad pads in A minor), 'combat' (adds drums and a pulsing bass),
  // 'boss' (D minor, fast, heavy), 'menu', or 'none' (night: silence on purpose).
  let mood = 'none', step = 0, nextT = 0, combat = 0;
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const PROG = { // chords as MIDI notes
    explore: [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]],      // Am F Dm E
    menu: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 55, 59]],         // Am G F Em
    boss: [[50, 53, 57], [46, 50, 53], [48, 52, 55], [49, 52, 57]],         // Dm Bb C A
  };
  function startMusic() { nextT = now() + 0.3; setInterval(schedule, 100); }
  function pad(t, notes, dur, vol, bright) {
    notes.forEach(n => {
      for (const det of [-6, 6]) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = N(n); o.detune.value = det;
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = bright; f.Q.value = 0.5;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dur);
        o.connect(f); f.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur + 0.1);
      }
    });
  }
  function pluck(t, n, vol, dur = 1.2) {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = N(n);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function drum(t, kind, vol) {
    if (kind === 'kick') { const o = ctx.createOscillator(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25); const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.4); }
    if (kind === 'tom') { const o = ctx.createOscillator(); o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.3); const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.4); }
    if (kind === 'snare') noise(musicBus, t, 0.2, 3000, 1500, 'bandpass', 0.8, vol);
    if (kind === 'hat') noise(musicBus, t, 0.05, 9000, 7000, 'highpass', 1, vol * 0.5);
  }
  function bass(t, n, dur, vol) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = N(n - 12);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 350;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function schedule() {
    if (!ctx) return;
    const target = mood === 'none' ? 0 : settings.music * (mood === 'boss' ? 0.55 : 0.45);
    musicBus.gain.setTargetAtTime(target, now(), mood === 'none' ? 1.5 : 2.5);
    while (nextT < now() + 0.4) {
      const t = nextT;
      if (mood === 'boss') {
        const beat = 0.2; // 150 bpm eighths... dramatic and escalating
        const bar = Math.floor(step / 16) % 4, s = step % 16;
        const ch = PROG.boss[bar];
        if (s === 0) pad(t, ch.map(n => n + 12), beat * 16, 0.05, 1400);
        bass(t, ch[0] + (s % 4 === 3 ? 12 : 0), beat * 0.9, 0.22);
        if (s % 4 === 0) drum(t, 'kick', 0.9);
        if (s % 8 === 4) drum(t, 'snare', 0.5);
        if (s % 2 === 1) drum(t, 'hat', 0.3);
        if (s === 14 || s === 15) drum(t, 'tom', 0.6);
        if (s % 4 === 2) pluck(t, ch[(s / 2) % 3 | 0] + 24, 0.08, 0.3);
        // brass-like stabs on the 1 and the "and of 2"
        if (s === 0 || s === 6) ch.forEach(n => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = N(n + 12); const g = ctx.createGain(); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; o.connect(f); f.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.45); });
        nextT += beat;
      } else if (mood === 'explore' || mood === 'menu') {
        const beat = 0.5;
        const prog = PROG[mood], bar = Math.floor(step / 8) % 4, s = step % 8;
        const ch = prog[bar];
        if (s === 0) { pad(t, ch, beat * 8.4, 0.035, 700); bass(t, ch[0], beat * 7, 0.08); }
        // a lonely piano-like line, sparse
        if ((s === 2 || s === 5 || s === 7) && Math.random() < 0.7) pluck(t, ch[(Math.random() * 3) | 0] + 12 + (Math.random() < 0.3 ? 12 : 0), 0.06, 2);
        if (combat > 0.3) {
          bass(t, ch[0], beat * 0.45, 0.16); bass(t + beat / 2, ch[0], beat * 0.45, 0.12);
          if (s % 2 === 0) drum(t, 'kick', 0.7 * combat);
          if (s % 4 === 2) drum(t, 'snare', 0.35 * combat);
          drum(t + beat / 2, 'hat', 0.25 * combat);
          if (s === 7) { drum(t, 'tom', 0.5 * combat); drum(t + beat / 2, 'tom', 0.5 * combat); }
        }
        nextT += beat;
      } else { nextT += 0.5; }
      step++;
    }
  }
  function setMood(m) { if (m !== mood) { mood = m; step = 0; } }
  function setCombat(c) { combat = c; }
  function setVolumes(m, s) { settings.music = m; settings.sfx = s; if (sfxBus) sfxBus.gain.value = s; }

  return {
    init, play: (n, ...a) => { if (ctx && SFX[n]) SFX[n](...a); }, engine, skid, setListener, setWind,
    setMood, setCombat, setVolumes, settings, get ready() { return !!ctx; },
  };
})();

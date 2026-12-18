/* POWER SURGE: sound effects and music, all made with the browser's synth. The music gets richer as the eras go by. */
(function () {
  'use strict';
  const PS = window.PS = window.PS || {};
  const AU = PS.audio = { vol: 0.7, mvol: 0.5 };
  let ac = null, master, mgain, noiseBuf, timer = null, song = null, step = 0, nextT = 0, curEra = 1;

  AU.init = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createGain(); master.gain.value = AU.vol; master.connect(ac.destination);
    mgain = ac.createGain(); mgain.gain.value = AU.mvol; mgain.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  AU.setVol = function (v, m) { AU.vol = v; AU.mvol = m; if (ac) { master.gain.value = v; mgain.gain.value = m; } };

  function tone(type, f0, f1, dur, vol, t, out, cutoff) {
    if (!ac) return; t = t || ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    let n = o; if (cutoff) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; o.connect(f); n = f; }
    n.connect(g); g.connect(out || master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, t, cutoff, out, hp) {
    if (!ac) return; t = t || ac.currentTime;
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = noiseBuf; f.type = hp ? 'highpass' : 'lowpass'; f.frequency.setValueAtTime(cutoff || 4000, t);
    if (!hp) f.frequency.exponentialRampToValueAtTime(Math.max(80, (cutoff || 4000) / 8), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f); f.connect(g); g.connect(out || master); s.start(t, Math.random() * 0.5, dur + 0.02);
  }

  const SFX = {
    blaster() { tone('square', 880, 220, 0.12, 0.16); },
    ember() { tone('square', 300, 900, 0.1, 0.14); tone('triangle', 200, 100, 0.12, 0.12); },
    blade() { noise(0.16, 0.2, 0, 6000, null, true); tone('sawtooth', 700, 1400, 0.1, 0.06); },
    shotgun() { noise(0.28, 0.5, 0, 2600); tone('square', 110, 50, 0.16, 0.25); },
    plasma() { tone('sawtooth', 1300, 400, 0.07, 0.09, 0, null, 3000); },
    rocket() { noise(0.4, 0.3, 0, 1200); tone('sawtooth', 160, 60, 0.3, 0.15); },
    photon() { tone('sine', 1500, 2400, 0.08, 0.1); tone('triangle', 750, 1200, 0.08, 0.06); },
    boom() { noise(0.6, 0.6, 0, 1400); tone('sine', 110, 30, 0.5, 0.5); },
    hit() { tone('square', 240, 120, 0.05, 0.1); },
    kill() { tone('square', 520, 60, 0.2, 0.16); noise(0.14, 0.14, 0, 3000); },
    hurt() { tone('sawtooth', 200, 70, 0.22, 0.25); },
    pick() { tone('square', 660, 0, 0.07, 0.12); if (ac) tone('square', 990, 0, 0.12, 0.12, ac.currentTime + 0.07); },
    coin() { tone('square', 988, 0, 0.06, 0.1); if (ac) tone('square', 1319, 0, 0.18, 0.1, ac.currentTime + 0.06); },
    weapon() { if (!ac) return; [523, 659, 784, 1047].forEach((f, i) => tone('square', f, 0, 0.16, 0.13, ac.currentTime + i * 0.09)); },
    jump() { tone('square', 260, 620, 0.14, 0.07); },
    door() { tone('sawtooth', 90, 50, 0.6, 0.2); noise(0.5, 0.15, 0, 900); },
    portal() { if (!ac) return; for (let i = 0; i < 8; i++) tone('triangle', 300 + i * 120, 0, 0.14, 0.1, ac.currentTime + i * 0.06); },
    thunder() { noise(1.8, 0.8, 0, 900); tone('sine', 70, 28, 1.4, 0.6); },
    zap() { noise(0.25, 0.5, 0, 7000, null, true); tone('sawtooth', 2000, 90, 0.3, 0.2); },
    ui() { tone('square', 700, 0, 0.05, 0.08); },
    text() { tone('square', 1200, 0, 0.015, 0.03); },
    shield() { tone('sine', 400, 1200, 0.3, 0.08); },
    die() { if (!ac) return; [392, 330, 262, 196, 131].forEach((f, i) => tone('square', f, 0, 0.22, 0.15, ac.currentTime + i * 0.16)); },
    win() { if (!ac) return; [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone('square', f, 0, 0.2, 0.13, ac.currentTime + i * 0.11)); }
  };
  AU.sfx = function (n) { if (ac && SFX[n]) SFX[n](); };

  /* ---- music: a tiny step sequencer; each era has its own sound chip ---- */
  const N = (semi) => 55 * Math.pow(2, semi / 12);
  const SONGS = {
    0: { bpm: 96, lead: 'triangle', bass: 'sine', L: [24, -1, 27, -1, 31, -1, 27, -1, 22, -1, 26, -1, 29, -1, 26, -1], B: [0, -1, -1, -1, 0, -1, -1, -1, -2, -1, -1, -1, -2, -1, -1, -1], pad: 1, cut: 1800 },
    1: { bpm: 132, lead: 'square', bass: 'square', L: [12, -1, 12, -1, 15, -1, 12, -1, 10, -1, 10, -1, 7, -1, 10, -1], B: [0, -1, 0, -1, 0, -1, 0, -1, -2, -1, -2, -1, -5, -1, -2, -1] },
    2: { bpm: 150, lead: 'square', bass: 'triangle', L: [24, 28, 31, 28, 24, 28, 31, 36, 26, 29, 33, 29, 26, 29, 31, 35], B: [0, -1, 12, -1, 0, -1, 12, -1, 5, -1, 17, -1, 7, -1, 19, -1], drum: 1 },
    3: { bpm: 120, lead: 'sawtooth', bass: 'triangle', L: [19, -1, 22, 24, 26, -1, 24, 22, 19, -1, 17, 19, 22, -1, 14, -1], B: [0, 0, 7, 0, 0, 0, 7, 0, -4, -4, 3, -4, -2, -2, 5, -2], drum: 1, cut: 2400, harm: 7 },
    4: { bpm: 100, lead: 'triangle', bass: 'sawtooth', L: [15, -1, -1, 18, -1, -1, 14, -1, 15, -1, -1, 21, -1, 18, -1, -1], B: [0, -1, -1, 0, -1, -1, 0, -1, -1, -1, -1, 1, -1, -1, 1, -1], drum: 1, cut: 700, pad: 1 },
    5: { bpm: 126, lead: 'sawtooth', bass: 'sawtooth', L: [12, -1, -1, -1, 15, -1, 14, -1, 12, -1, -1, -1, 10, -1, 7, -1], B: [0, 0, -1, 0, 0, -1, 0, 0, -4, -4, -1, -4, -2, -2, -1, -2], drum: 2, cut: 1100, pad: 1 },
    6: { bpm: 140, lead: 'square', bass: 'sine', L: [24, -1, 24, 31, -1, 29, -1, 27, 24, -1, 24, 22, -1, 24, -1, 27], B: [0, -1, -1, 0, -1, -1, 0, -1, -4, -1, -1, -4, -1, -1, -2, -2], drum: 2, cut: 3000 },
    7: { bpm: 128, lead: 'sawtooth', bass: 'sawtooth', L: [12, 19, 24, 19, 12, 19, 24, 27, 8, 15, 20, 15, 10, 17, 22, 26], B: [0, 0, 0, 0, 0, 0, 0, 0, -4, -4, -4, -4, -2, -2, -2, -2], drum: 2, cut: 2600, pad: 1 }
  };
  function tick() {
    if (!ac || !song) return;
    const sl = 60 / song.bpm / 4;
    while (nextT < ac.currentTime + 0.12) {
      const i = step % 16, t = nextT, bar = Math.floor(step / 16) % 4;
      const tr = (bar === 2 ? 5 : bar === 3 ? 3 : 0);
      const l = song.L[i], b = song.B[i];
      if (l >= 0) { tone(song.lead, N(l + tr + 12), 0, sl * 1.8, 0.07, t, mgain, song.cut); if (song.harm) tone(song.lead, N(l + tr + 12 + song.harm), 0, sl * 1.8, 0.03, t, mgain, song.cut); }
      if (b >= 0) tone(song.bass, N(b + tr), 0, sl * 1.9, 0.13, t, mgain, song.cut ? Math.min(song.cut, 900) : 0);
      if (song.pad && i === 0) { for (const s of [0, 7, 15]) tone('sawtooth', N(s + tr + 12), 0, sl * 16, 0.02, t, mgain, 600); }
      if (song.drum) { if (i % 8 === 0) tone('sine', 140, 40, 0.14, 0.3, t, mgain); if (i % 8 === 4) noise(0.1, song.drum > 1 ? 0.2 : 0.12, t, 5000, mgain); if (song.drum > 1 && i % 2 === 0) noise(0.03, 0.05, t, 9000, mgain, true); }
      nextT += sl; step++;
    }
  }
  AU.music = function (id) {
    if (id === null || id === undefined) { song = null; return; }
    AU.init(); if (!ac) return;
    curEra = id; song = SONGS[id] || SONGS[0]; step = 0; nextT = ac.currentTime + 0.05;
    if (!timer) timer = setInterval(tick, 40);
  };
})();

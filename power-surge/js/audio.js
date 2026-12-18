/* POWER SURGE: sound effects and music, all made with the browser's synth. The music gets richer as the eras go by. */
(function () {
  'use strict';
  const PS = window.PS = window.PS || {};
  const AU = PS.audio = { vol: 0.7, mvol: 0.5 };
  let ac = null, master, mgain, analyser, noiseBuf, timer = null, song = null, step = 0, nextT = 0;

  AU.init = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createGain(); master.gain.value = AU.vol;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; master.connect(comp); comp.connect(ac.destination);
    analyser = ac.createAnalyser(); analyser.fftSize = 2048; comp.connect(analyser);
    mgain = ac.createGain(); mgain.gain.value = AU.mvol * 4.5; mgain.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  AU.setVol = function (v, m) { AU.vol = v; AU.mvol = m; if (ac) { master.gain.value = v; mgain.gain.value = m * 4.5; } };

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

  /* ---- music ----
     Every song is written from a chord progression. The bass, the arpeggio and the drums follow the chords,
     and the tune is composed once from the chord notes (the same way every time), so each era has its own
     theme. The instruments get richer as the consoles get newer. */
  const N = (semi) => 55 * Math.pow(2, semi / 12);
  const MIN = [0, 2, 3, 5, 7, 8, 10], MAJ = [0, 2, 4, 5, 7, 9, 11];
  // prog: [root, 'm' or 'M'] per bar.  R: rhythm shapes for the tune (16 steps, 1 = a note starts).
  const SONGS = {
    title: { bpm: 122, key: 0, minor: 1, prog: [[0, 'm'], [-4, 'M'], [3, 'M'], [-2, 'M'], [0, 'm'], [-4, 'M'], [5, 'm'], [7, 'M']], lead: 'sawtooth', bass: 'sawtooth', arp: 'square', pad: 1, drum: 2, cut: 2600, bassPat: 'x.x.x.x.x.x.x.xx', R: ['x..x..x.x...x.x.', 'x...x.x.x.......', 'x.x.x..x..x.x...', 'x.......x.x.x.x.'], seed: 11, oct: 24 },
    story: { bpm: 84, key: 5, minor: 1, prog: [[5, 'm'], [1, 'M'], [8, 'M'], [3, 'M'], [5, 'm'], [1, 'M'], [10, 'm'], [0, 'M']], lead: 'triangle', bass: 'sine', arp: 'triangle', pad: 1, drum: 0, cut: 1800, bassPat: 'x.......x.......', R: ['x...x...x.x.....', 'x.....x.x.......', 'x...x.x...x.....', 'x.......x...x...'], seed: 23, oct: 24, arpSlow: 1 },
    ending: { bpm: 108, key: 3, minor: 0, prog: [[3, 'M'], [10, 'M'], [0, 'm'], [8, 'M'], [3, 'M'], [10, 'M'], [8, 'M'], [10, 'M']], lead: 'triangle', bass: 'triangle', arp: 'square', pad: 1, drum: 1, cut: 2600, bassPat: 'x...x...x...x.x.', R: ['x..x..x.x...x...', 'x...x...x.x.x...', 'x.x...x.x.......', 'x..x..x.x.x.x...'], seed: 31, oct: 24 },
    1: { bpm: 126, key: 0, minor: 1, prog: [[0, 'm'], [0, 'm'], [-2, 'M'], [-2, 'M'], [0, 'm'], [0, 'm'], [3, 'M'], [-2, 'M']], lead: 'square', bass: 'square', arp: null, pad: 0, drum: 0, cut: 0, bassPat: 'x...x...x...x...', R: ['x...x...x...x...', 'x.x.....x.x.....', 'x...x.x.x...x...', 'x.......x.......'], seed: 5, oct: 12, plain: 1 },
    2: { bpm: 152, key: 3, minor: 0, prog: [[3, 'M'], [3, 'M'], [8, 'M'], [10, 'M'], [3, 'M'], [0, 'm'], [8, 'M'], [10, 'M']], lead: 'square', bass: 'triangle', arp: 'square', pad: 0, drum: 1, cut: 0, bassPat: 'x.x.x.x.x.x.x.x.', R: ['x.xx.x.xx.x.x...', 'x.x.x..x.x.x....', 'xx.x.x.x..x.x.x.', 'x..x..x.x.x.x...'], seed: 7, oct: 24, bounce: 1 },
    3: { bpm: 112, key: 2, minor: 1, prog: [[2, 'm'], [10, 'M'], [5, 'M'], [0, 'M'], [2, 'm'], [10, 'M'], [7, 'm'], [9, 'M']], lead: 'sawtooth', bass: 'triangle', arp: 'square', pad: 1, drum: 1, cut: 2200, bassPat: 'x..x..x.x..x..x.', R: ['x...x.x.x...x.x.', 'x.....x.x.x.....', 'x.x.x...x..x..x.', 'x.......x.x.x.x.'], seed: 13, oct: 24, harm: 1 },
    4: { bpm: 92, key: 4, minor: 1, prog: [[4, 'm'], [4, 'm'], [5, 'M'], [4, 'm'], [0, 'm'], [0, 'm'], [10, 'M'], [11, 'M']], lead: 'triangle', bass: 'sawtooth', arp: 'sine', pad: 1, drum: 1, cut: 800, bassPat: 'x.....x...x.....', R: ['x.....x.....x...', 'x...x.......x...', 'x.......x.x.....', 'x.x.........x...'], seed: 17, oct: 24, arpSlow: 1 },
    5: { bpm: 128, key: 0, minor: 1, prog: [[0, 'm'], [0, 'm'], [-4, 'M'], [-2, 'M'], [0, 'm'], [3, 'M'], [-4, 'M'], [-5, 'M']], lead: 'sawtooth', bass: 'sawtooth', arp: 'sawtooth', pad: 1, drum: 2, cut: 1500, bassPat: 'xx.xx.xxxx.xx.xx', R: ['x.......x...x...', 'x...x.x.x.......', 'x.....x.x...x.x.', 'x.......x.......'], seed: 19, oct: 24 },
    6: { bpm: 140, key: 7, minor: 0, prog: [[7, 'M'], [2, 'M'], [4, 'm'], [0, 'M'], [7, 'M'], [2, 'M'], [0, 'M'], [2, 'M']], lead: 'square', bass: 'sine', arp: 'triangle', pad: 0, drum: 3, cut: 3200, bassPat: 'x..x..x...x.x...', R: ['x.x..x.x..x.x...', 'x..x..x.x.......', 'x.x.x..x.x..x.x.', 'x..x....x.x.x...'], seed: 29, oct: 24, bounce: 1 },
    7: { bpm: 124, key: 9, minor: 1, prog: [[9, 'm'], [5, 'M'], [0, 'M'], [7, 'M'], [9, 'm'], [5, 'M'], [2, 'm'], [4, 'M']], lead: 'sawtooth', bass: 'sawtooth', arp: 'sawtooth', pad: 1, drum: 2, cut: 3000, bassPat: 'xxxxxxxxxxxxxxxx', R: ['x.....x.x...x...', 'x...x...x.x.x...', 'x.x...x.x.....x.', 'x.......x...x.x.'], seed: 37, oct: 24, arpFast: 1 }
  };
  SONGS.boss = Object.assign({}, SONGS[7], { bpm: 148, seed: 41, bassPat: 'xxxxxxxxxxxxxxxx', R: ['x.x.x...x.x.x...', 'x..x..x.x..x..x.', 'x.x.x.x.x.......', 'x...x.x.x.x.x.x.'] });

  /* write the tune: chord notes on the strong beats, steps of the scale in between */
  function compose(sg) {
    if (sg.tune) return; let s = sg.seed * 7919; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const scale = sg.minor ? MIN : MAJ, pool = []; for (let o = 0; o < 3; o++) for (const d of scale) pool.push(sg.key + d + o * 12);
    const near = (v) => { let b = 0; for (let i = 0; i < pool.length; i++) if (Math.abs(pool[i] - v) < Math.abs(pool[b] - v)) b = i; return b; };
    let idx = near(sg.key + 12 + 4); sg.tune = [];
    const bars = sg.prog.length * 2;
    for (let b = 0; b < bars; b++) {
      const ch = sg.prog[b % sg.prog.length], third = ch[1] === 'm' ? 3 : 4, tones = [ch[0], ch[0] + third, ch[0] + 7], shape = sg.R[(b + (b >= sg.prog.length ? 1 : 0)) % sg.R.length], notes = [];
      for (let i = 0; i < 16; i++) {
        if (shape[i] !== 'x') continue;
        if (i % 8 === 0 || rnd() < 0.3) {          // land on a note of the chord
          let best = idx, bd = 99; for (let k = 0; k < pool.length; k++) { const pc = ((pool[k] - tones[0]) % 12 + 12) % 12; if ((pc === 0 || pc === third || pc === 7) && Math.abs(k - idx) < bd + (rnd() < 0.3 ? 2 : 0) && k !== idx) { bd = Math.abs(k - idx); best = k; } } idx = best;
        } else idx += rnd() < 0.5 ? 1 : -1;
        idx = Math.max(3, Math.min(pool.length - 4, idx));
        notes.push([i, pool[idx]]);
      }
      if (b % 4 === 3 && notes.length) { let k = idx; while (((pool[k] - tones[0]) % 12 + 12) % 12 !== 0 && k > 0) k--; notes[notes.length - 1][1] = pool[k]; idx = k; }   // end the phrase at home
      for (let n = 0; n < notes.length; n++) notes[n][2] = (n + 1 < notes.length ? notes[n + 1][0] : 16) - notes[n][0];
      sg.tune.push(notes);
    }
  }
  function tick() {
    if (!ac || !song) return;
    const sl = 60 / song.bpm / 4, L = song.prog.length;
    while (nextT < ac.currentTime + 0.14) {
      const i = step % 16, bar = Math.floor(step / 16), t = nextT, ch = song.prog[bar % L], third = ch[1] === 'm' ? 3 : 4, root = ch[0];
      const intro = bar < 2 && !song.plain;                         // the tune waits two bars
      if (!intro) for (const n of song.tune[bar % song.tune.length]) if (n[0] === i) {
        const d = Math.min(n[2], 6) * sl * 0.95; tone(song.lead, N(n[1] + song.oct), 0, d, 0.15, t, mgain, song.cut);
        if (song.harm) tone(song.lead, N(n[1] + song.oct - (song.minor ? 9 : 8)), 0, d, 0.06, t, mgain, song.cut);
        if (song.lead === 'sawtooth') tone('sawtooth', N(n[1] + song.oct) * 1.006, 0, d, 0.07, t, mgain, song.cut);
      }
      if (song.bassPat[i] === 'x') { const up = song.bounce && i % 4 === 2 ? 12 : 0; tone(song.bass, N(root + (root > 6 ? -12 : 0) + up), 0, sl * (song.bassPat === 'xxxxxxxxxxxxxxxx' ? 0.9 : 1.8), 0.24, t, mgain, song.cut ? Math.min(song.cut, 700) : 0); }
      if (song.arp) { const every = song.arpSlow ? 4 : song.arpFast ? 1 : 2; if (i % every === 0) { const tn = [0, third, 7, 12, 7, third][(i / every) % 6]; tone(song.arp, N(root + tn + 24), 0, sl * every * 0.9, song.arpSlow ? 0.09 : 0.055, t, mgain, song.cut || 3000); } }
      if (song.pad && i === 0) for (const tn of [0, third, 7]) tone('sawtooth', N(root + tn + 12), 0, sl * 16, 0.035, t, mgain, 700);
      if (song.drum) {
        if (i % 8 === 0 || (song.drum > 1 && i === 10) || (song.drum > 2 && i === 7)) tone('sine', 150, 42, 0.16, 0.5, t, mgain);
        if (i % 8 === 4) noise(0.12, song.drum > 1 ? 0.26 : 0.16, t, 5200, mgain);
        if (song.drum > 1 && i % 2 === 0) noise(0.03, 0.07, t, 9000, mgain, true);
        if (song.drum > 2 && i % 4 === 3) noise(0.02, 0.05, t, 9000, mgain, true);
        if (bar % 4 === 3 && i >= 12 && song.drum > 1) noise(0.06, 0.14, t, 3000, mgain);
      }
      nextT += sl; step++;
    }
  }
  /* id: 'title', 'story', 'ending', 'boss' or a level number 1-7. null stops the music. */
  AU.music = function (id) {
    AU.want = id;
    if (id === null || id === undefined) { song = null; AU.playing = null; return; }
    AU.init(); if (!ac) return; if (AU.playing === id) return;
    song = SONGS[id] || SONGS.title; compose(song); AU.playing = id; step = 0; nextT = ac.currentTime + 0.06;
    if (!timer) timer = setInterval(tick, 40);
  };
  /* browsers only allow sound after a click or key press: this starts whatever song is waiting */
  AU.wake = function () { AU.init(); if (AU.want !== undefined && AU.want !== null && AU.playing !== AU.want) AU.music(AU.want); };
  AU.level = function () { if (!analyser) return 0; const d = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(d); let s = 0; for (const v of d) s += v * v; return Math.sqrt(s / d.length); };
})();

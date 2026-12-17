// Mr. Morris's Game Studio: a tiny synthesizer for the Sound maker and the Music maker.
// Everything is made from numbers (no recordings), turned into a .wav file the game can play.
(function () {
  'use strict';
  const SR = 22050;

  // One sound effect. o: wave, freq (start pitch), slide (end pitch), len (seconds), attack,
  // vib (wobble depth 0-1), vibSpeed, duty (square width), arp (pitch jump), arpAt (when), vol.
  function sfx(o) {
    const len = Math.max(0.03, Math.min(2, Number(o.len) || 0.3));
    const n = Math.floor(SR * len), out = new Float32Array(n);
    const att = Math.max(0.001, Math.min(len * 0.9, Number(o.attack) || 0.005));
    const f0 = Math.max(20, Number(o.freq) || 440), f1 = Math.max(20, Number(o.slide) || f0);
    let phase = 0, noise = 0, lastStep = -1, lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, p = t / len;
      let f = f0 * Math.pow(f1 / f0, p);
      if (o.arp && t >= (Number(o.arpAt) || 0.1)) f *= Number(o.arp);
      if (o.vib) f *= 1 + Number(o.vib) * 0.25 * Math.sin(2 * Math.PI * (Number(o.vibSpeed) || 8) * t);
      phase += f / SR;
      const ph = phase % 1;
      let v;
      switch (o.wave) {
        case 'sine': v = Math.sin(2 * Math.PI * ph); break;
        case 'triangle': v = 1 - 4 * Math.abs(ph - 0.5); break;
        case 'saw': v = 2 * ph - 1; break;
        case 'noise': { const s = Math.floor(phase * 2); if (s !== lastStep) { lastStep = s; noise = Math.random() * 2 - 1; } v = noise; break; }
        default: v = ph < (Number(o.duty) || 0.5) ? 0.8 : -0.8;
      }
      // Soften noise a little so explosions rumble instead of hiss.
      if (o.wave === 'noise') { lp += (v - lp) * Math.min(1, f / 3000); v = lp * 1.6; }
      const env = t < att ? t / att : Math.pow(Math.max(0, 1 - (t - att) / (len - att)), 1.6);
      out[i] = Math.max(-1, Math.min(1, v * env * (o.vol == null ? 0.7 : Number(o.vol))));
    }
    return out;
  }

  const PRESETS = {
    coin: { wave: 'square', freq: 990, slide: 990, len: 0.25, arp: 1.5, arpAt: 0.06, duty: 0.5 },
    jump: { wave: 'square', freq: 300, slide: 700, len: 0.22, duty: 0.25 },
    laser: { wave: 'saw', freq: 1400, slide: 200, len: 0.2 },
    explosion: { wave: 'noise', freq: 900, slide: 60, len: 0.8 },
    hit: { wave: 'noise', freq: 1600, slide: 300, len: 0.18 },
    powerup: { wave: 'triangle', freq: 300, slide: 1200, len: 0.6, vib: 0.4, vibSpeed: 14 },
    blip: { wave: 'square', freq: 660, slide: 660, len: 0.07, duty: 0.5 },
    lose: { wave: 'triangle', freq: 500, slide: 90, len: 0.9, vib: 0.3, vibSpeed: 6 },
    boing: { wave: 'sine', freq: 180, slide: 520, len: 0.35, vib: 0.8, vibSpeed: 18 },
  };
  function random() {
    const waves = ['square', 'saw', 'triangle', 'sine', 'noise'];
    const r = (a, b) => a + Math.random() * (b - a);
    const wave = waves[Math.floor(Math.random() * waves.length)];
    const o = { wave, freq: Math.round(r(120, 1600)), len: +r(0.08, 0.7).toFixed(2), duty: +r(0.15, 0.6).toFixed(2) };
    o.slide = Math.random() < 0.3 ? o.freq : Math.round(r(60, 1800));
    if (Math.random() < 0.3) { o.vib = +r(0.1, 0.8).toFixed(2); o.vibSpeed = Math.round(r(4, 20)); }
    if (Math.random() < 0.25) { o.arp = +r(1.2, 2).toFixed(2); o.arpAt = +r(0.03, o.len / 2).toFixed(2); }
    return o;
  }

  // Music: a loop of 16 steps. song: { bpm, wave, notes: [row][step] (row 0 = highest), drums: { kick: [], snare: [], hat: [] } }
  const SCALE = [['E5', 659.25], ['D5', 587.33], ['C5', 523.25], ['A4', 440], ['G4', 392], ['E4', 329.63], ['D4', 293.66], ['C4', 261.63]];
  const STEPS = 16;
  function music(song) {
    const bpm = Math.max(60, Math.min(200, Number(song.bpm) || 120));
    const step = 60 / bpm / 4, n = Math.floor(SR * step * STEPS), out = new Float32Array(n);
    const add = (start, buf) => { const s0 = Math.floor(start * SR); for (let i = 0; i < buf.length; i++) out[(s0 + i) % n] += buf[i]; };
    const noteLen = step * 1.8;
    for (let s = 0; s < STEPS; s++) {
      const t = s * step;
      SCALE.forEach(([, f], row) => { if (song.notes && song.notes[row] && song.notes[row][s]) add(t, sfx({ wave: song.wave || 'square', freq: f, slide: f, len: noteLen, attack: 0.01, duty: 0.5, vol: 0.28 })); });
      const d = song.drums || {};
      if (d.kick && d.kick[s]) add(t, sfx({ wave: 'sine', freq: 150, slide: 45, len: 0.22, vol: 0.9 }));
      if (d.snare && d.snare[s]) add(t, sfx({ wave: 'noise', freq: 2400, slide: 1200, len: 0.16, vol: 0.45 }));
      if (d.hat && d.hat[s]) add(t, sfx({ wave: 'noise', freq: 6000, slide: 6000, len: 0.04, vol: 0.25 }));
    }
    for (let i = 0; i < n; i++) out[i] = Math.max(-1, Math.min(1, out[i]));
    return out;
  }
  function emptySong() { return { bpm: 120, wave: 'square', notes: SCALE.map(() => new Array(STEPS).fill(false)), drums: { kick: new Array(STEPS).fill(false), snare: new Array(STEPS).fill(false), hat: new Array(STEPS).fill(false) } }; }
  function randomSong() {
    const s = emptySong();
    let row = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < STEPS; i++) {
      if (Math.random() < 0.6) { row = Math.max(0, Math.min(SCALE.length - 1, row + Math.floor(Math.random() * 5) - 2)); s.notes[row][i] = true; }
      s.drums.kick[i] = i % 4 === 0; s.drums.snare[i] = i % 8 === 4; s.drums.hat[i] = i % 2 === 0;
    }
    s.wave = ['square', 'triangle', 'saw', 'sine'][Math.floor(Math.random() * 4)];
    s.bpm = 100 + Math.floor(Math.random() * 6) * 10;
    return s;
  }

  // Samples -> a 16-bit .wav data URL.
  function wav(samples) {
    const n = samples.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), true);
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return 'data:audio/wav;base64,' + btoa(bin);
  }

  let ctx = null, playing = null;
  function play(samples, loop) {
    stop();
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const b = ctx.createBuffer(1, samples.length, SR);
      b.copyToChannel ? b.copyToChannel(samples, 0) : b.getChannelData(0).set(samples);
      const src = ctx.createBufferSource(); src.buffer = b; src.loop = !!loop; src.connect(ctx.destination); src.start();
      playing = src;
    } catch (e) { /* no audio */ }
  }
  function stop() { if (playing) { try { playing.stop(); } catch (e) { /* already stopped */ } playing = null; } }

  window.GS_SYNTH = { SR, sfx, PRESETS, random, music, SCALE, STEPS, emptySong, randomSong, wav, play, stop };
})();

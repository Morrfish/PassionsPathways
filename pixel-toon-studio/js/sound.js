// Pixel Toon Studio: sound. Retro sound effects and chiptune songs are made
// from maths (no sound files), and recorded or imported clips play beside them.
const SR = 44100;

// Add one sound to a buffer. wave: square | tri | saw | sine | noise
// (for noise, f0 and f1 are how bright the hiss is).
function osc(out, t0, dur, o) {
  const n0 = Math.floor(t0 * SR), n = Math.floor(dur * SR);
  const f0 = o.f0 || 440, f1 = o.f1 || f0, vol = o.vol ?? 0.4, att = (o.a ?? 0.004) * SR, rel = (o.r ?? 0.02) * SR;
  let ph = 0, lp = 0, seed = (o.seed || 1) * 9301 + 49297;
  for (let i = 0; i < n && n0 + i < out.length; i++) {
    const p = i / n;
    let f = o.lin ? f0 + (f1 - f0) * p : f0 * Math.pow(f1 / f0, p);
    if (o.vib) f += o.vib * Math.sin((2 * Math.PI * (o.vibRate || 6) * i) / SR);
    let x;
    if (o.wave === 'noise') {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const white = seed / 0x3fffffff - 1;
      lp += (1 - Math.exp((-2 * Math.PI * f) / SR)) * (white - lp); x = lp * 1.6;
    } else {
      ph += f / SR; const q = ph % 1;
      x = o.wave === 'tri' ? 4 * Math.abs(q - 0.5) - 1 : o.wave === 'saw' ? 2 * q - 1 : o.wave === 'sine' ? Math.sin(2 * Math.PI * q) : q < (o.duty || 0.5) ? 1 : -1;
    }
    let env = 1;
    if (i < att) env = i / att;
    if (o.decay) env *= Math.exp(-p * o.decay);
    if (o.hump) env *= Math.sin(Math.PI * p);
    if (n - i < rel) env *= (n - i) / rel;
    out[n0 + i] += x * vol * env;
  }
}
function make(len, parts) {
  const out = new Float32Array(Math.ceil(len * SR));
  for (const [t0, dur, o] of parts) osc(out, t0, dur, o);
  return out;
}
const N = (name) => {           // note name to pitch: C4, F#5, Bb3
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(name);
  if (!m) return 0;
  const semi = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * Math.pow(2, (semi - 9 + (+m[3] - 4) * 12) / 12);
};
const arp = (notes, step, o, len = step) => notes.map((nm, i) => [i * step, len, { ...o, f0: N(nm) }]);

export const SFX = {
  throw:   { label: 'Throw', icon: '🤾', make: () => make(0.3, [[0, 0.28, { wave: 'noise', f0: 400, f1: 5000, vol: 0.5, hump: 1 }]]) },
  whoosh:  { label: 'Whoosh', icon: '💨', make: () => make(0.5, [[0, 0.48, { wave: 'noise', f0: 3000, f1: 300, vol: 0.5, hump: 1 }]]) },
  hit:     { label: 'Hit', icon: '👊', make: () => make(0.25, [[0, 0.1, { wave: 'noise', f0: 2500, f1: 300, vol: 0.6, decay: 4 }], [0, 0.2, { wave: 'tri', f0: 170, f1: 55, vol: 0.7, decay: 3 }]]) },
  bonk:    { label: 'Bonk', icon: '🔨', make: () => make(0.22, [[0, 0.18, { wave: 'tri', f0: 420, f1: 140, vol: 0.7, decay: 3 }], [0, 0.05, { wave: 'square', f0: 900, f1: 500, vol: 0.2 }]]) },
  thud:    { label: 'Thud', icon: '🪨', make: () => make(0.3, [[0, 0.26, { wave: 'sine', f0: 110, f1: 38, vol: 0.9, decay: 3 }], [0, 0.06, { wave: 'noise', f0: 700, f1: 200, vol: 0.4 }]]) },
  pop:     { label: 'Pop', icon: '🫧', make: () => make(0.1, [[0, 0.07, { wave: 'sine', f0: 380, f1: 1100, vol: 0.6 }]]) },
  blip:    { label: 'Blip', icon: '▫️', make: () => make(0.07, [[0, 0.05, { wave: 'square', f0: 880, vol: 0.3 }]]) },
  jump:    { label: 'Jump', icon: '⬆️', make: () => make(0.2, [[0, 0.17, { wave: 'square', f0: 250, f1: 640, vol: 0.3, duty: 0.25 }]]) },
  boing:   { label: 'Boing', icon: '🌀', make: () => make(0.5, [[0, 0.45, { wave: 'sine', f0: 180, f1: 420, vol: 0.6, vib: 60, vibRate: 22, decay: 2 }]]) },
  coin:    { label: 'Coin', icon: '🪙', make: () => make(0.4, [[0, 0.07, { wave: 'square', f0: 988, vol: 0.3 }], [0.07, 0.3, { wave: 'square', f0: 1319, vol: 0.3, decay: 3 }]]) },
  powerup: { label: 'Power up', icon: '⭐', make: () => make(0.6, arp(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.08, { wave: 'square', vol: 0.28, duty: 0.25 }, 0.1)) },
  sparkle: { label: 'Sparkle', icon: '✨', make: () => make(0.7, arp(['E7', 'B6', 'G7', 'D7', 'A7', 'E7', 'B7'], 0.08, { wave: 'sine', vol: 0.25, decay: 4 }, 0.16)) },
  ding:    { label: 'Ding', icon: '🔔', make: () => make(0.9, [[0, 0.85, { wave: 'sine', f0: 1760, vol: 0.4, decay: 5 }], [0, 0.85, { wave: 'sine', f0: 3520, vol: 0.12, decay: 7 }]]) },
  jingle:  { label: 'Jingle bells', icon: '🛷', make: () => make(0.9, [0, 0.2, 0.4, 0.6].flatMap((t) => [[t, 0.18, { wave: 'sine', f0: 2637, vol: 0.2, decay: 5 }], [t, 0.18, { wave: 'sine', f0: 3136, vol: 0.14, decay: 5 }], [t, 0.06, { wave: 'noise', f0: 9000, vol: 0.18 }]])) },
  hurt:    { label: 'Ouch', icon: '💢', make: () => make(0.3, [[0, 0.26, { wave: 'saw', f0: 420, f1: 110, vol: 0.35 }]]) },
  zap:     { label: 'Zap', icon: '⚡', make: () => make(0.3, [[0, 0.25, { wave: 'saw', f0: 1400, f1: 180, vol: 0.3 }], [0, 0.25, { wave: 'square', f0: 700, f1: 90, vol: 0.2 }]]) },
  explode: { label: 'Boom', icon: '💥', make: () => make(0.9, [[0, 0.85, { wave: 'noise', f0: 3500, f1: 120, vol: 0.9, decay: 3 }], [0, 0.4, { wave: 'sine', f0: 90, f1: 30, vol: 0.8, decay: 2 }]]) },
  crash:   { label: 'Crash', icon: '🥁', make: () => make(0.8, [[0, 0.75, { wave: 'noise', f0: 9000, f1: 3000, vol: 0.5, decay: 4 }], [0, 0.15, { wave: 'square', f0: 300, f1: 90, vol: 0.3 }]]) },
  splat:   { label: 'Splat', icon: '🍅', make: () => make(0.3, [[0, 0.2, { wave: 'noise', f0: 1800, f1: 250, vol: 0.7, decay: 3 }], [0.02, 0.18, { wave: 'sine', f0: 240, f1: 70, vol: 0.5 }]]) },
  step:    { label: 'Footstep', icon: '👣', make: () => make(0.08, [[0, 0.05, { wave: 'noise', f0: 900, f1: 300, vol: 0.5, decay: 3 }]]) },
  knock:   { label: 'Knock knock', icon: '🚪', make: () => make(0.5, [0, 0.16, 0.32].map((t) => [t, 0.08, { wave: 'tri', f0: 210, f1: 120, vol: 0.8, decay: 4 }])) },
  fall:    { label: 'Falling whistle', icon: '📉', make: () => make(0.9, [[0, 0.85, { wave: 'sine', f0: 1500, f1: 260, vol: 0.35, lin: 1, vib: 12 }]]) },
  rise:    { label: 'Rising whistle', icon: '📈', make: () => make(0.6, [[0, 0.55, { wave: 'sine', f0: 300, f1: 1500, vol: 0.35 }]]) },
  laugh:   { label: 'Ho ho ho', icon: '🎅', make: () => make(1.0, [0, 0.3, 0.6].flatMap((t, i) => [[t, 0.22, { wave: 'saw', f0: 150 - i * 12, f1: 105 - i * 8, vol: 0.4, a: 0.02, decay: 1.5 }], [t, 0.22, { wave: 'sine', f0: 300 - i * 24, f1: 210 - i * 16, vol: 0.25, decay: 1.5 }]])) },
  giggle:  { label: 'Giggle', icon: '😆', make: () => make(0.6, [0, 0.1, 0.2, 0.3, 0.4].map((t, i) => [t, 0.08, { wave: 'square', f0: 700 + (i % 2) * 180 - i * 20, vol: 0.22, duty: 0.3 }])) },
  gasp:    { label: 'Gasp', icon: '😱', make: () => make(0.4, [[0, 0.35, { wave: 'noise', f0: 600, f1: 4000, vol: 0.4, a: 0.1 }]]) },
  honk:    { label: 'Honk', icon: '📯', make: () => make(0.4, [[0, 0.32, { wave: 'square', f0: 311, vol: 0.25 }], [0, 0.32, { wave: 'square', f0: 370, vol: 0.25 }]]) },
  buzz:    { label: 'Wrong buzzer', icon: '❌', make: () => make(0.5, [[0, 0.45, { wave: 'saw', f0: 110, vol: 0.4 }], [0, 0.45, { wave: 'square', f0: 116, vol: 0.25 }]]) },
  sad:     { label: 'Sad trombone', icon: '😢', make: () => make(1.7, [['Bb3', 0, 0.35], ['A3', 0.38, 0.35], ['Ab3', 0.76, 0.35], ['G3', 1.14, 0.5]].map(([nm, t, d]) => [t, d, { wave: 'saw', f0: N(nm), f1: N(nm) * 0.97, vol: 0.3, vib: 5, a: 0.03 }])) },
  win:     { label: 'Ta-da!', icon: '🏆', make: () => make(1.2, [...arp(['C5', 'C5', 'C5'], 0.11, { wave: 'square', vol: 0.25 }, 0.09), [0.36, 0.7, { wave: 'square', f0: N('G5'), vol: 0.25, decay: 1 }], [0.36, 0.7, { wave: 'square', f0: N('E5'), vol: 0.18, decay: 1 }], [0.36, 0.7, { wave: 'tri', f0: N('C4'), vol: 0.4, decay: 1 }]]) },
  rimshot: { label: 'Ba dum tss', icon: '🤣', make: () => make(1.1, [[0, 0.14, { wave: 'tri', f0: 190, f1: 120, vol: 0.8, decay: 3 }], [0.2, 0.16, { wave: 'tri', f0: 140, f1: 85, vol: 0.8, decay: 3 }], [0.45, 0.6, { wave: 'noise', f0: 9000, f1: 5000, vol: 0.45, decay: 4 }]]) },
  drumroll:{ label: 'Drum roll', icon: '🥁', make: () => make(1.5, [...Array.from({ length: 30 }, (_, i) => [i * 0.04, 0.05, { wave: 'noise', f0: 1800, f1: 600, vol: 0.25 + i * 0.008, decay: 3, seed: i + 1 }]), [1.22, 0.25, { wave: 'noise', f0: 8000, f1: 3000, vol: 0.5, decay: 3 }]]) },
  alarm:   { label: 'Alarm', icon: '🚨', make: () => make(0.8, [0, 0.2, 0.4, 0.6].map((t, i) => [t, 0.19, { wave: 'square', f0: i % 2 ? 660 : 880, vol: 0.22 }])) },
};

// ---- songs: a few voices, each a line of notes like "E5 E5 E5:2 - G5" ----
// A note is one unit long unless it says ":n". "-" is a rest. Drum voices use
// k (kick), s (snare), h (hat).
export function renderSong(song) {
  const unit = (60 / (song.bpm || 120)) * (song.unit || 0.5);
  const voices = (song.voices || []).map((v) => {
    const toks = String(v.notes || '').split(/\s+/).filter((t) => t && t !== '|');
    let pos = 0; const ev = [];
    for (const tok of toks) { const [nm, len] = tok.split(':'); const n = +len || 1; ev.push({ nm, pos, n }); pos += n; }
    return { v, ev, len: pos };
  });
  const total = Math.max(1, ...voices.map((x) => x.len)) * unit;
  const out = new Float32Array(Math.ceil(total * SR));
  for (const { v, ev } of voices) {
    for (const e of ev) {
      const t = e.pos * unit, d = e.n * unit;
      if (e.nm === '-' || e.nm === 'r') continue;
      if (v.wave === 'drums') {
        if (e.nm === 'k') osc(out, t, 0.14, { wave: 'sine', f0: 150, f1: 45, vol: (v.vol ?? 0.6), decay: 3 });
        else if (e.nm === 's') osc(out, t, 0.12, { wave: 'noise', f0: 5000, f1: 1500, vol: (v.vol ?? 0.6) * 0.6, decay: 4 });
        else osc(out, t, 0.04, { wave: 'noise', f0: 11000, vol: (v.vol ?? 0.6) * 0.35, decay: 3 });
        continue;
      }
      const f = N(e.nm) * Math.pow(2, v.oct || 0);
      if (f) osc(out, t, d * (v.gate ?? 0.85), { wave: v.wave || 'square', f0: f, vol: v.vol ?? 0.2, duty: v.duty ?? 0.5, decay: v.decay ?? 1.2, r: 0.03 });
    }
  }
  return out;
}

// Stock music that every project can use. Jingle Bells is public domain; the rest were written for this studio.
export const SONGS = {
  jingle: { label: 'Jingle Bells', bpm: 200, voices: [
    { wave: 'square', duty: 0.25, vol: 0.2, notes: 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5 G5 G5 F5 D5 C5:4' },
    { wave: 'tri', vol: 0.34, notes: 'C3:2 G3:2 C3:2 G3:2 C3:2 G3:2 C3:2 G3:2 F3:2 C3:2 C3:2 G3:2 D3:2 A3:2 G3:2 G3:2 C3:2 G3:2 C3:2 G3:2 C3:2 G3:2 C3:2 G3:2 F3:2 C3:2 C3:2 G3:2 G3:2 G3:2 C3:4' },
    { wave: 'drums', vol: 0.5, notes: 'k h s h k h s h k h s h k h s h k h s h k h s h k h s h k h s h k h s h k h s h k h s h k h s h k h s h k h s h k h s h k:4' } ] },
  bounce: { label: 'Happy Bounce', bpm: 150, voices: [
    { wave: 'square', duty: 0.25, vol: 0.18, notes: 'C5 E5 G5 E5 A5 G5 E5:2 D5 F5 A5 F5 G5 F5 D5:2 C5 E5 G5 C6 B5 G5 E5:2 F5 E5 D5 G5 C5:4' },
    { wave: 'tri', vol: 0.32, notes: 'C3:2 G3:2 C3:2 G3:2 D3:2 A3:2 G3:2 G3:2 C3:2 G3:2 E3:2 G3:2 F3:2 G3:2 C3:4' },
    { wave: 'drums', vol: 0.45, notes: 'k h s h k k s h k h s h k k s h k h s h k k s h k h s h k:4' } ] },
  sneaky: { label: 'Sneaky Tiptoe', bpm: 110, voices: [
    { wave: 'square', duty: 0.125, vol: 0.18, gate: 0.4, notes: 'D4 - F4 - A4 - G#4 - D4 - F4 - A4:2 - - C#4 - E4 - G4 - F#4 - C#4 - E4 - G4:2 - -' },
    { wave: 'tri', vol: 0.34, gate: 0.5, notes: 'D3 - - A2 D3 - - A2 D3 - - A2 D3:2 - - C#3 - - A2 C#3 - - A2 C#3 - - A2 C#3:2 - -' } ] },
  chase: { label: 'The Chase', bpm: 190, voices: [
    { wave: 'square', duty: 0.25, vol: 0.17, notes: 'A4 C5 E5 A5 E5 C5 A4 C5 G4 B4 D5 G5 D5 B4 G4 B4 F4 A4 C5 F5 C5 A4 F4 A4 E4 G#4 B4 E5 G#5 E5 B4 G#4' },
    { wave: 'saw', vol: 0.16, notes: 'A2 A2 A3 A2 A2 A2 A3 A2 G2 G2 G3 G2 G2 G2 G3 G2 F2 F2 F3 F2 F2 F2 F3 F2 E2 E2 E3 E2 E2 E2 E3 E2' },
    { wave: 'drums', vol: 0.5, notes: 'k h s h k h s h k h s h k h s h k h s h k h s h k h s h k s s s' } ] },
  sad: { label: 'Rainy Day', bpm: 80, voices: [
    { wave: 'tri', vol: 0.3, decay: 0.6, notes: 'A4:2 C5:2 E5:3 D5 C5:2 B4:2 A4:4 F4:2 A4:2 C5:3 B4 A4:2 G#4:2 A4:4' },
    { wave: 'sine', vol: 0.3, decay: 0.4, notes: 'A2:4 E3:4 A2:4 E3:4 F2:4 C3:4 E2:4 A2:4' } ] },
  victory: { label: 'Victory March', bpm: 140, voices: [
    { wave: 'square', duty: 0.5, vol: 0.18, notes: 'G4 C5 E5 G5:2 E5 G5:3 - A5:2 G5 E5 C5 D5 E5:3 - G4 C5 E5 G5:2 E5 C6:3 - B5 A5 G5 F5 E5 D5 C5:3 -' },
    { wave: 'tri', vol: 0.34, notes: 'C3:2 G3:2 C3:2 G3:2 C3:2 G3:2 F3:2 C3:2 G3:2 G3:2 C3:2 G3:2 C3:2 G3:2 C3:2 G3:2 F3:2 G3:2 C3:4' },
    { wave: 'drums', vol: 0.45, notes: 'k h s h k h s s k h s h k h s s k h s h k h s s k h s h k h s s k h s h k:4' } ] },
};

export class AudioEngine {
  constructor() { this.buffers = new Map(); this.peaks = new Map(); this.live = []; this.ctx = null; }
  ensure() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  key(clip) { return clip.sfx ? 'sfx:' + clip.sfx : clip.song ? 'song:' + clip.song : 'blob:' + clip.src; }
  fromSamples(data) { const b = this.ensure().createBuffer(1, data.length, SR); b.copyToChannel(data, 0); return b; }
  // Get the sound for a clip ready. songs = the cartoon's own songs; getBlob fetches a saved recording.
  async prepare(clip, songs, getBlob) {
    const key = this.key(clip);
    if (this.buffers.has(key)) return this.buffers.get(key);
    let buf = null;
    if (clip.sfx) { if (SFX[clip.sfx]) buf = this.fromSamples(SFX[clip.sfx].make()); }
    else if (clip.song) { const s = (songs && songs[clip.song]) || SONGS[clip.song]; if (s) buf = this.fromSamples(renderSong(s)); }
    else if (clip.src && getBlob) {
      const blob = await getBlob(clip.src);
      if (blob) { try { buf = await this.ensure().decodeAudioData(await blob.arrayBuffer()); } catch (e) { buf = null; } }
    }
    if (buf) this.buffers.set(key, buf);
    return buf;
  }
  forget(prefix) { for (const k of [...this.buffers.keys()]) if (k.startsWith(prefix)) { this.buffers.delete(k); this.peaks.delete(k); } }
  buffer(clip) { return this.buffers.get(this.key(clip)) || null; }
  length(clip) {
    const b = this.buffer(clip);
    if (clip.dur) return clip.dur;
    return b ? Math.max(0.05, b.duration - (clip.offset || 0)) : 1;
  }
  wave(clip, cols) {                       // loudness outline for the timeline
    const b = this.buffer(clip); if (!b) return null;
    const key = this.key(clip); let pk = this.peaks.get(key);
    if (!pk) {
      const d = b.getChannelData(0), n = Math.min(4000, Math.ceil(b.duration * 200)), step = d.length / n; pk = new Float32Array(n);
      for (let i = 0; i < n; i++) { let m = 0; const a = Math.floor(i * step), z = Math.floor((i + 1) * step); for (let j = a; j < z; j += 8) { const v = Math.abs(d[j]); if (v > m) m = v; } pk[i] = m; }
      this.peaks.set(key, pk);
    }
    return { pk, dur: b.duration };
  }
  // Start every clip that should sound from time T on. Returns the audio-clock time that matches T.
  play(clips, T, { rate = 1 } = {}) {
    const ctx = this.ensure(); this.stop();
    const t0 = ctx.currentTime + 0.07;
    for (const clip of clips) {
      if (clip.mute) continue;
      const buf = this.buffer(clip); if (!buf) continue;
      const len = this.length(clip);
      if (clip.t + len <= T) continue;
      const skip = Math.max(0, T - clip.t), when = t0 + Math.max(0, clip.t - T), playFor = len - skip;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const loop = !!clip.song || clip.loop; src.loop = loop;
      const g = ctx.createGain(); const vol = clip.vol ?? 1;
      const fi = clip.fadeIn || 0, fo = clip.fadeOut || 0, end = when + playFor;
      g.gain.setValueAtTime(fi > skip ? vol * (skip / fi) : vol, when);
      if (fi > skip) g.gain.linearRampToValueAtTime(vol, when + (fi - skip));
      if (fo > 0) { g.gain.setValueAtTime(vol, Math.max(when, end - fo)); g.gain.linearRampToValueAtTime(0, end); }
      src.connect(g).connect(this.master);
      let off = (clip.offset || 0) + skip; if (loop) off %= buf.duration;
      src.start(when, off, loop ? undefined : playFor);
      src.stop(end);
      this.live.push(src);
    }
    return t0;
  }
  stop() { for (const s of this.live) { try { s.stop(); } catch (e) { /* already ended */ } } this.live = []; }
  preview(clip) {
    const ctx = this.ensure(); const buf = this.buffer(clip); if (!buf) return;
    if (this.pre) { try { this.pre.stop(); } catch (e) { /* ended */ } }
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(this.master); src.start(); src.stop(ctx.currentTime + Math.min(buf.duration, 8)); this.pre = src;
  }
}

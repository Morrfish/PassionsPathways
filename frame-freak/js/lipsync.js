// Real-time lip sync: listens to any audio and picks the letter-sound mouth shape.
// Vowels are told apart by their two main resonances (formants F1/F2),
// hissy sounds become S or F shapes, and sudden stops become M/B/P (lips closing).

export class LipSync {
  constructor(ctx) {
    this.ctx = ctx;
    this.an = ctx.createAnalyser();
    this.an.fftSize = 2048;
    this.an.smoothingTimeConstant = 0.2;
    this.sink = ctx.createGain(); this.sink.gain.value = 0;
    this.an.connect(this.sink); this.sink.connect(ctx.destination);
    this.freq = new Float32Array(this.an.frequencyBinCount);
    this.mag = new Float32Array(this.an.frequencyBinCount);
    this.time = new Float32Array(this.an.fftSize);
    this.state = { open: 0, level: 0, viseme: 'rest' };
    this.sensitivity = 1;
    this.cand = 'rest'; this.candN = 0; this.closeT = 0; this.prevLevel = 0;
  }
  get input() { return this.an; }

  band(lo, hi) {
    const hz = this.ctx.sampleRate / this.an.fftSize;
    let s = 0;
    for (let i = Math.max(1, Math.floor(lo / hz)); i <= Math.min(this.mag.length - 1, Math.ceil(hi / hz)); i++) s += this.mag[i];
    return s;
  }
  peak(lo, hi) {
    const hz = this.ctx.sampleRate / this.an.fftSize;
    let best = lo, bv = -1;
    for (let i = Math.max(2, Math.floor(lo / hz)); i <= Math.min(this.mag.length - 3, Math.ceil(hi / hz)); i++) {
      const v = this.mag[i - 2] + this.mag[i - 1] * 2 + this.mag[i] * 3 + this.mag[i + 1] * 2 + this.mag[i + 2];
      if (v > bv) { bv = v; best = i * hz; }
    }
    return best;
  }

  classify(level) {
    const low = this.band(80, 1000), hiss = this.band(2500, 5000), sib = this.band(5000, 10000);
    const tot = low + this.band(1000, 2500) + hiss + sib + 1e-9;
    if ((hiss + sib) / tot > 0.42 && low / tot < 0.35) return sib > hiss * 0.9 ? 'etc' : 'fv';
    const f1 = this.peak(250, 950);
    const f2 = this.peak(Math.max(f1 + 300, 850), 2900);
    if (f1 >= 680) return 'ai';
    if (f2 >= 1850) return f1 < 380 && level < 0.45 ? 'etc' : 'e';
    if (f2 <= 1050) return f1 < 420 ? (level < 0.35 ? 'wq' : 'u') : 'o';
    if (f1 < 420) return f2 < 1400 ? 'l' : 'e';
    if (f2 < 1300) return 'o';
    return f1 > 540 ? 'ai' : 'e';
  }

  update(dt = 1 / 60) {
    this.an.getFloatTimeDomainData(this.time);
    let sum = 0;
    for (let i = 0; i < this.time.length; i++) sum += this.time[i] * this.time[i];
    const rms = Math.sqrt(sum / this.time.length);
    const db = 20 * Math.log10(rms + 1e-9);
    const level = Math.max(0, Math.min(1, (db + 52 - (this.sensitivity - 1) * 14) / 30));
    const st = this.state;
    let v = 'rest';
    if (level > 0.07) {
      this.an.getFloatFrequencyData(this.freq);
      for (let i = 0; i < this.freq.length; i++) this.mag[i] = Math.pow(10, this.freq[i] / 20);
      v = this.classify(level);
    }
    // a quick drop from loud to quiet looks like the lips closing (M, B, P)
    if (this.prevLevel > 0.3 && level < this.prevLevel * 0.45) this.closeT = 0.07;
    this.prevLevel = level;
    if (this.closeT > 0) { this.closeT -= dt; v = 'mbp'; }
    // don't flicker: a new shape has to show up twice in a row
    if (v === this.cand) this.candN++; else { this.cand = v; this.candN = 1; }
    if (this.candN >= 2 || v === 'mbp' || v === 'rest') st.viseme = v;
    const target = st.viseme === 'rest' || st.viseme === 'mbp' ? 0 : Math.min(1, 0.25 + level);
    st.open += (target - st.open) * (target > st.open ? 0.6 : 0.3);
    st.level += (level - st.level) * (level > st.level ? 0.6 : 0.28);
    return st;
  }
}

export function mergeVoices(a, b) {
  if (!a) return b; if (!b) return a;
  return a.level >= b.level ? a : b;
}

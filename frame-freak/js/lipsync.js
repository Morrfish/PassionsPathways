// Real-time lip sync: turns any audio signal into mouth shapes
// (open / wide "ee" / round "oo" / teeth "ss-ff") by looking at loudness
// and where the energy sits in the frequency spectrum.

export class LipSync {
  constructor(ctx) {
    this.ctx = ctx;
    this.an = ctx.createAnalyser();
    this.an.fftSize = 1024;
    this.an.smoothingTimeConstant = 0.25;
    // keep the analyser "pulled" by the graph without making any sound
    this.sink = ctx.createGain(); this.sink.gain.value = 0;
    this.an.connect(this.sink); this.sink.connect(ctx.destination);
    this.freq = new Float32Array(this.an.frequencyBinCount);
    this.time = new Float32Array(this.an.fftSize);
    this.state = { open: 0, wide: 0, round: 0, teeth: 0, level: 0 };
    this.sensitivity = 1;
  }
  get input() { return this.an; }

  band(lo, hi) {
    const hz = this.ctx.sampleRate / this.an.fftSize;
    let s = 0;
    for (let i = Math.max(1, Math.floor(lo / hz)); i <= Math.min(this.freq.length - 1, Math.ceil(hi / hz)); i++) {
      s += Math.pow(10, this.freq[i] / 20);
    }
    return s;
  }

  update() {
    this.an.getFloatTimeDomainData(this.time);
    let sum = 0;
    for (let i = 0; i < this.time.length; i++) sum += this.time[i] * this.time[i];
    const rms = Math.sqrt(sum / this.time.length);
    const db = 20 * Math.log10(rms + 1e-9);
    const level = Math.max(0, Math.min(1, (db + 52 - (this.sensitivity - 1) * 14) / 30));
    const t = { open: 0, wide: 0, round: 0, teeth: 0, level };
    if (level > 0.06) {
      this.an.getFloatFrequencyData(this.freq);
      const low = this.band(90, 350), m1 = this.band(350, 1000), m2 = this.band(1000, 2600), hi = this.band(2600, 5000), sib = this.band(5000, 10000);
      const tot = low + m1 + m2 + hi + sib + 1e-9;
      t.open = Math.min(1, 0.15 + level * 1.05);
      t.wide = Math.min(1, Math.max(0, (m2 + hi * 0.5) / tot * 2.8 - 0.25));
      t.round = Math.min(1, Math.max(0, ((low + m1) / tot - 0.62) * 3.2)) * (1 - t.wide * 0.8);
      const sr = (sib + hi * 0.4) / tot;
      if (sr > 0.28) { t.teeth = Math.min(1, (sr - 0.28) * 5); t.open *= 1 - t.teeth * 0.65; t.wide = Math.max(t.wide, 0.6); t.round = 0; }
    }
    const st = this.state;
    for (const k of ['open', 'wide', 'round', 'teeth', 'level']) {
      const a = t[k] > st[k] ? 0.6 : 0.28;
      st[k] += (t[k] - st[k]) * a;
    }
    return st;
  }
}

export function mergeVoices(a, b) {
  if (!a) return b; if (!b) return a;
  return a.level >= b.level ? a : b;
}

// Onset analyzer: turns microphone audio into an "onset strength" number
// about 180 times a second. Runs in the audio thread (AudioWorklet).
// The same class is used by the Node tests.
(function () {
  var N = 1024;          // analysis window (samples)
  var HOP = 256;         // one value per HOP samples

  function FluxAnalyzer(sampleRate) {
    this.sr = sampleRate;
    this.buf = new Float32Array(N);   // circular
    this.pos = 0;
    this.win = new Float32Array(N);
    var sum = 0, i;
    for (i = 0; i < N; i++) { this.win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)); sum += this.win[i]; }
    for (i = 0; i < N; i++) this.win[i] /= sum / 2;   // full-scale sine -> magnitude 1
    this.re = new Float32Array(N);
    this.im = new Float32Array(N);
    this.prev = new Float32Array(N / 2);
    this.lo = Math.max(1, Math.round(70 * N / sampleRate));
    this.hi = Math.min(N / 2 - 1, Math.round(9000 * N / sampleRate));
    // bit reversal + trig tables
    this.rev = new Uint16Array(N);
    var bits = Math.log2(N);
    for (i = 0; i < N; i++) {
      var r = 0;
      for (var b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b);
      this.rev[i] = r;
    }
    this.cos = new Float32Array(N / 2);
    this.sin = new Float32Array(N / 2);
    for (i = 0; i < N / 2; i++) { this.cos[i] = Math.cos(2 * Math.PI * i / N); this.sin[i] = Math.sin(2 * Math.PI * i / N); }
    this.sq = 0;          // running sum of squares for RMS over the hop
    this.count = 0;
  }

  // Feed samples; calls cb(flux, rms) every HOP samples.
  FluxAnalyzer.prototype.feed = function (x, cb) {
    for (var i = 0; i < x.length; i++) {
      var s = x[i];
      this.buf[this.pos] = s;
      this.pos = (this.pos + 1) & (N - 1);
      this.sq += s * s;
      if (++this.count === HOP) {
        var rms = Math.sqrt(this.sq / HOP);
        this.sq = 0; this.count = 0;
        cb(this.flux(), rms);
      }
    }
  };

  FluxAnalyzer.prototype.flux = function () {
    var re = this.re, im = this.im, rev = this.rev, i, j, k;
    for (i = 0; i < N; i++) {
      re[rev[i]] = this.buf[(this.pos + i) & (N - 1)] * this.win[i];
      im[rev[i]] = 0;
    }
    for (var size = 2; size <= N; size <<= 1) {
      var half = size >> 1, step = N / size;
      for (i = 0; i < N; i += size) {
        for (j = 0, k = 0; j < half; j++, k += step) {
          var wr = this.cos[k], wi = -this.sin[k];
          var a = i + j, b = a + half;
          var tr = re[b] * wr - im[b] * wi, ti = re[b] * wi + im[b] * wr;
          re[b] = re[a] - tr; im[b] = im[a] - ti;
          re[a] += tr; im[a] += ti;
        }
      }
    }
    var f = 0, prev = this.prev;
    for (i = this.lo; i <= this.hi; i++) {
      var m = Math.log(1 + 1000 * Math.sqrt(re[i] * re[i] + im[i] * im[i]));
      var d = m - prev[i];
      if (d > 0) f += d;
      prev[i] = m;
    }
    return f;
  };

  // ---- Chroma: how much of each of the 12 note names is sounding ----
  // Uses a long window so low guitar notes a semitone apart can be told apart.
  var CN = 8192, CHOP = 2048;
  function ChromaAnalyzer(sampleRate) {
    this.sr = sampleRate;
    this.buf = new Float32Array(CN);
    this.pos = 0; this.count = 0;
    this.win = new Float32Array(CN);
    var i, sum = 0;
    for (i = 0; i < CN; i++) { this.win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (CN - 1)); sum += this.win[i]; }
    for (i = 0; i < CN; i++) this.win[i] /= sum / 2;
    this.re = new Float32Array(CN); this.im = new Float32Array(CN);
    this.mag = new Float32Array(CN / 2);
    this.rev = new Uint16Array(CN);
    var bits = Math.log2(CN);
    for (i = 0; i < CN; i++) { var r = 0; for (var b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); this.rev[i] = r; }
    this.cos = new Float32Array(CN / 2); this.sin = new Float32Array(CN / 2);
    for (i = 0; i < CN / 2; i++) { this.cos[i] = Math.cos(2 * Math.PI * i / CN); this.sin[i] = Math.sin(2 * Math.PI * i / CN); }
    this.lo = Math.max(2, Math.floor(72 * CN / sampleRate));
    this.hi = Math.min(CN / 2 - 2, Math.ceil(2100 * CN / sampleRate));
  }
  // Feed samples; calls cb(Float32Array(24)) every CHOP samples:
  // [0..11] all notes C..B, [12..23] only the low notes (likely the chord's root).
  ChromaAnalyzer.prototype.feed = function (x, cb) {
    for (var i = 0; i < x.length; i++) {
      this.buf[this.pos] = x[i];
      this.pos = (this.pos + 1) & (CN - 1);
      if (++this.count === CHOP) { this.count = 0; cb(this.chroma()); }
    }
  };
  ChromaAnalyzer.prototype.chroma = function () {
    var re = this.re, im = this.im, rev = this.rev, i, j, k;
    for (i = 0; i < CN; i++) { re[rev[i]] = this.buf[(this.pos + i) & (CN - 1)] * this.win[i]; im[rev[i]] = 0; }
    for (var size = 2; size <= CN; size <<= 1) {
      var half = size >> 1, step = CN / size;
      for (i = 0; i < CN; i += size) {
        for (j = 0, k = 0; j < half; j++, k += step) {
          var wr = this.cos[k], wi = -this.sin[k], a = i + j, b = a + half;
          var tr = re[b] * wr - im[b] * wi, ti = re[b] * wi + im[b] * wr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        }
      }
    }
    var mag = this.mag, out = new Float32Array(24), hzPerBin = this.sr / CN;
    for (i = this.lo - 1; i <= this.hi + 1; i++) mag[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]);
    for (i = this.lo; i <= this.hi; i++) {
      var m = mag[i];
      if (m < mag[i - 1] || m <= mag[i + 1] || m < 1e-5) continue;       // peaks only
      var den = mag[i - 1] - 2 * m + mag[i + 1];
      var off = den < 0 ? 0.5 * (mag[i - 1] - mag[i + 1]) / den : 0;
      var f = (i + off) * hzPerBin;
      var pitch = 69 + 12 * Math.log2(f / 440), near = Math.round(pitch), dev = pitch - near;
      var w = Math.sqrt(m) * Math.exp(-0.5 * (dev / 0.28) * (dev / 0.28));
      var pc = ((near % 12) + 12) % 12;
      out[pc] += w * (f > 1000 ? 0.6 : 1);
      if (f < 270) out[12 + pc] += w;
    }
    return out;
  };

  FluxAnalyzer.HOP = HOP;
  FluxAnalyzer.Chroma = ChromaAnalyzer;
  FluxAnalyzer.CHROMA_HOP = CHOP;

  if (typeof module !== 'undefined' && module.exports) module.exports = FluxAnalyzer;

  if (typeof registerProcessor !== 'undefined') {
    registerProcessor('onset-analyzer', class extends AudioWorkletProcessor {
      constructor() {
        super();
        this.an = new FluxAnalyzer(sampleRate);
        this.ch = new ChromaAnalyzer(sampleRate);
        this.samples = 0;
        this.out = [];
        this.first = 0;
      }
      process(inputs) {
        var ch = inputs[0] && inputs[0][0];
        var x = ch || this.zero || (this.zero = new Float32Array(128));
        var self = this;
        var base = currentFrame;
        var n = 0;
        this.an.feed(x, function (flux, rms) {
          // global frame index: window ends at this sample
          var g = Math.round((base + x.length) / HOP);
          if (!self.out.length) self.first = g;
          self.out.push(flux, rms);
          n++;
        });
        this.ch.feed(x, function (c) { self.port.postMessage({ chroma: c }); });
        if (this.out.length >= 8) {
          this.port.postMessage({ g: this.first, v: this.out });
          this.out = [];
        }
        return true;
      }
    });
  }
})();

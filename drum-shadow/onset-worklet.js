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
    // reference: the band's own (pitched) output, so its leak into the microphone can be removed
    this.rbuf = new Float32Array(CN); this.rmag = new Float32Array(CN / 2); this.refOn = false; this.refSq = 0;
    this.edges = [72, 150, 300, 600, 1200, 2100].map(function (f) { return Math.round(f * CN / sampleRate); });
    this.ratios = []; this.leak = [];
    for (i = 0; i < 5; i++) { this.ratios.push([]); this.leak.push(0); }
    this.zr = 0; this.zi = 0; this.tune = 0;   // how far the player's tuning is from A440, in semitones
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
  // ref (optional): the band's own output, same length as x, delayed to line up with the mic.
  ChromaAnalyzer.prototype.feed = function (x, cb, ref) {
    for (var i = 0; i < x.length; i++) {
      this.buf[this.pos] = x[i];
      var rv = ref ? ref[i] : 0;
      this.rbuf[this.pos] = rv; this.refSq += rv * rv;
      this.pos = (this.pos + 1) & (CN - 1);
      if (++this.count === CHOP) { this.count = 0; cb(this.chroma()); }
    }
  };
  ChromaAnalyzer.prototype.chroma = function () {
    var useRef = this.refSq > 1e-7 || this.refTail > 0;
    this.refTail = this.refSq > 1e-7 ? 4 : (this.refTail || 0) - 1;
    this.refSq = 0;
    if (useRef) { this.spectrum(this.rbuf, this.rmag); this.spectrum(this.buf, this.mag); this.removeBand(); }
    else this.spectrum(this.buf, this.mag);
    return this.fold();
  };
  // Take the band's own sound out of the microphone spectrum. How loudly the band
  // comes back (the leak) is learned per frequency band from the spots where the
  // band has a clear partial: the quietest ratios there are leak with no player on top.
  ChromaAnalyzer.prototype.removeBand = function () {
    var mag = this.mag, r = this.rmag, i, b;
    for (b = 0; b < 5; b++) {
      var q = this.ratios[b];
      for (i = Math.max(2, this.edges[b]); i < this.edges[b + 1]; i++) {
        if (r[i] > 2e-4 && r[i] >= r[i - 1] && r[i] > r[i + 1]) { q.push(mag[i] / r[i]); if (q.length > 160) q.shift(); }
      }
      if (q.length >= 12) {
        var s = q.slice().sort(function (x, y) { return x - y; });
        this.leak[b] = s[Math.floor(s.length * 0.3)];
      }
      var g = this.leak[b] * ChromaAnalyzer.OVER;
      if (g > 0) for (i = Math.max(2, this.edges[b]); i < this.edges[b + 1]; i++) {
        // subtract as power: the player's sound and the leak add with random phase
        var lk = g * Math.max(r[i - 1], r[i], r[i + 1]), m = mag[i] * mag[i] - lk * lk;
        mag[i] = m > 0 ? Math.sqrt(m) : 0;
      }
    }
  };
  ChromaAnalyzer.prototype.spectrum = function (buf, mag) {
    var re = this.re, im = this.im, rev = this.rev, i, j, k;
    for (i = 0; i < CN; i++) { re[rev[i]] = buf[(this.pos + i) & (CN - 1)] * this.win[i]; im[rev[i]] = 0; }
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
    for (i = this.lo - 2; i <= this.hi + 2; i++) mag[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]);
  };
  ChromaAnalyzer.prototype.fold = function () {
    var mag = this.mag, out = new Float32Array(24), hzPerBin = this.sr / CN, i, zr = 0, zi = 0;
    for (i = this.lo; i <= this.hi; i++) {
      var m = mag[i];
      if (m < mag[i - 1] || m <= mag[i + 1] || m < 1e-5) continue;       // peaks only
      var den = mag[i - 1] - 2 * m + mag[i + 1];
      var off = den < 0 ? 0.5 * (mag[i - 1] - mag[i + 1]) / den : 0;
      var f = (i + off) * hzPerBin;
      var pitch = 69 + 12 * Math.log2(f / 440);
      var sm = Math.sqrt(m);
      if (f > 150) { zr += sm * Math.cos(2 * Math.PI * pitch); zi += sm * Math.sin(2 * Math.PI * pitch); }
      pitch -= this.tune;
      var near = Math.round(pitch), dev = pitch - near;
      var w = sm * Math.exp(-0.5 * (dev / 0.28) * (dev / 0.28));
      var pc = ((near % 12) + 12) % 12;
      out[pc] += w * (f > 1000 ? 0.6 : 1);
      if (f < 270) out[12 + pc] += w;
    }
    // follow the player's tuning slowly (a guitar is rarely exactly at A440)
    var zn = Math.sqrt(zr * zr + zi * zi);
    if (zn > 0.05) {
      this.zr += 0.04 * (zr / zn - this.zr); this.zi += 0.04 * (zi / zn - this.zi);
      this.tune = Math.atan2(this.zi, this.zr) / (2 * Math.PI);
    }
    return out;
  };

  FluxAnalyzer.HOP = HOP;
  ChromaAnalyzer.OVER = 1.0;   // how much of the estimated leak to take out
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
        var ref = inputs[1] && inputs[1][0];
        this.ch.feed(x, function (c) { self.port.postMessage({ chroma: c, leak: self.ch.leak, tune: self.ch.tune }); }, ref || null);
        if (this.out.length >= 8) {
          this.port.postMessage({ g: this.first, v: this.out });
          this.out = [];
        }
        return true;
      }
    });
  }
})();

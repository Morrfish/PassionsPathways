// Beat tracker: takes the stream of onset-strength values and works out
// tempo, where the beats fall, and how far the drummer's grid has drifted
// from the player. Plain JavaScript so it runs in the page and in Node tests.
(function (root) {
  function BeatTracker(frameRate) {
    this.fr = frameRate;                 // onset frames per second
    this.N = Math.ceil(frameRate * 20);  // ring length (20 s)
    this.ose = new Float32Array(this.N); // onset strength
    this.lev = new Float32Array(this.N); // loudness (RMS)
    this.extra = new Float32Array(this.N);
    this.mask = new Uint8Array(this.N);
    this.head = -1;                      // newest frame index written
    this.ema = 0;
    this.noise = 0;                      // slow estimate of background flux
    this.center = 105;                   // tempo the current drum style expects
    this.sens = 1;                       // sensitivity multiplier (higher = more sensitive)
    this.level = 0;                      // smoothed loudness
    this.scale = 0;                      // typical onset peak strength
    this.lastOnset = -1e9;               // frame of last onset
    this.activityStart = null;           // frame where the current phrase began
    this.listenFrom = 0;
    this.hist = [];
    this.tentative = null;
    this.onsetFlag = false;              // set when an onset is seen (UI clears it)
    this.a = 1 - Math.exp(-1 / (0.35 * frameRate));
    this.aLev = 1 - Math.exp(-1 / (0.25 * frameRate));
  }

  var P = BeatTracker.prototype;

  P.threshold = function () {
    return Math.max(1.2, this.noise * 2) / this.sens;
  };

  // New analysis frame from the microphone.
  P.push = function (g, flux, rms) {
    if (g <= this.head) return;
    if (this.head < 0 || g - this.head > this.N) { this.head = g - 1; this.warm = g + Math.round(1.0 * this.fr); }
    while (this.head < g - 1) {          // fill any gap with silence
      this.head++;
      var k = this.head % this.N;
      this.ose[k] = this.extra[k]; this.extra[k] = 0; this.mask[k] = 0; this.lev[k] = 0;
    }
    this.head = g;
    var i = g % this.N;
    this.ema += this.a * (flux - this.ema);
    var v = flux - this.ema;
    if (v < 0) v = 0;
    // background: follows flux down fast, up slowly
    if (g < this.warm) this.noise += 0.05 * (flux - this.noise);
    else if (flux < this.noise) this.noise += 0.02 * (flux - this.noise);
    else if (flux < this.noise * 2.5 + 0.5) this.noise += 0.002 * (flux - this.noise);
    if (v < this.threshold() * 0.5 || g < this.warm) v = 0;
    if (this.mask[i]) { v = 0; this.mask[i] = 0; }
    v += this.extra[i]; this.extra[i] = 0;
    this.ose[i] = v;
    this.lev[i] = rms;
    this.level += this.aLev * (rms - this.level);
    if (v > this.threshold()) this.noteOnset(g, v);
  };

  P.noteOnset = function (g, v) {
    if (g - this.lastOnset < 0.07 * this.fr) return;
    if (g - this.lastOnset > 2.5 * this.fr || this.activityStart === null) {
      this.activityStart = Math.max(g, this.listenFrom);
      this.hist = [];
    }
    this.lastOnset = g;
    this.scale = this.scale ? this.scale + 0.15 * (v - this.scale) : v;
    this.onsetFlag = true;
    if (this.onOnset) this.onOnset(g / this.fr);
  };

  // An onset from somewhere other than the mic (MIDI note, screen tap). t in seconds.
  P.addImpulse = function (t, vel) {
    var g = Math.round(t * this.fr);
    var s = vel * Math.max(this.threshold() * 4, this.scale || 0);
    for (var d = -1; d <= 1; d++) {
      var gg = g + d, w = d === 0 ? 1 : 0.5, i = ((gg % this.N) + this.N) % this.N;
      if (gg <= this.head) { if (gg > this.head - this.N) this.ose[i] += s * w; }
      else this.extra[i] += s * w;
    }
    if (g <= this.head) this.noteOnset(g, s); else this.noteOnset(this.head, s);
  };

  // Ignore what the mic hears around time t (our own drum hit coming back).
  P.maskAt = function (t) {
    var g0 = Math.floor((t - 0.02) * this.fr), g1 = Math.ceil((t + 0.04) * this.fr);
    for (var g = g0; g <= g1; g++) {
      if (g > this.head) this.mask[((g % this.N) + this.N) % this.N] = 1;
    }
  };

  P.now = function () { return this.head / this.fr; };

  P.reset = function () {
    this.activityStart = null;
    this.listenFrom = this.head + Math.round(0.3 * this.fr);
    this.hist = [];
    this.tentative = null;
    this.lastOnset = -1e9;
  };

  // Linear copy of the last n frames, lightly smoothed.
  P.window = function (n) {
    n = Math.min(n, this.N - 2, this.head + 1);
    var x = new Float32Array(n), start = this.head - n + 1, i;
    for (i = 0; i < n; i++) x[i] = this.ose[(start + i) % this.N];
    var y = new Float32Array(n);
    for (i = 1; i < n - 1; i++) y[i] = 0.25 * x[i - 1] + 0.5 * x[i] + 0.25 * x[i + 1];
    return y;
  };

  // Smoothed value at fractional frame g (absolute index).
  P.at = function (g) {
    if (g < 1 || g >= this.head) return 0;
    if (g <= this.head - this.N + 2) return 0;
    var i = Math.floor(g), f = g - i, N = this.N;
    var a = this.ose[(i - 1) % N], b = this.ose[i % N], c = this.ose[(i + 1) % N], d = this.ose[(i + 2) % N];
    var s0 = 0.25 * a + 0.5 * b + 0.25 * c, s1 = 0.25 * b + 0.5 * c + 0.25 * d;
    return s0 + f * (s1 - s0);
  };

  // Tempo from autocorrelation of the onset curve since frame `from`.
  P.estimateTempo = function (from) {
    var fr = this.fr;
    var n = Math.min(Math.round(fr * 8), this.head - from + 1);
    if (n < fr * 2) return null;
    var x = this.window(n), i, l, mean = 0;
    n = x.length;
    for (i = 0; i < n; i++) mean += x[i];
    mean /= n;
    for (i = 0; i < n; i++) x[i] -= mean;
    var minLag = Math.round(fr * 60 / 200), maxLag = Math.round(fr * 60 / 50);
    var top = Math.min(n - Math.round(fr), maxLag * 4);
    if (top < minLag * 2) return null;
    var acf = new Float32Array(top + 2), e0 = 0;
    for (i = 0; i < n; i++) e0 += x[i] * x[i];
    e0 /= n;
    if (e0 <= 0) return null;
    for (l = 1; l <= top + 1; l++) {
      var s = 0;
      for (i = l; i < n; i++) s += x[i] * x[i - l];
      acf[l] = s / (n - l) / e0;
    }
    var W = [1, 0.8, 0.5, 0.4];
    var best = -1, bestLag = 0, bestComb = 0, score = new Float32Array(maxLag + 2);
    for (l = minLag; l <= Math.min(maxLag, top); l++) {
      var c = 0, ws = 0;
      for (var k = 1; k <= 4; k++) {
        if (k * l > top) break;
        // take the best value within +-k/2 frames so small tempo error does not smear multiples
        var m = acf[k * l];
        if (k > 1) { m = Math.max(m, acf[k * l - 1], acf[k * l + 1]); }
        c += W[k - 1] * m; ws += W[k - 1];
      }
      if (ws < 1.7) continue;            // need at least two multiples
      c /= ws;
      var bpm = 60 * fr / l;
      var z = Math.log2(bpm / this.center) / 0.6;
      var sc = c * Math.exp(-0.5 * z * z);
      // three even strums per "beat" that are all as strong as the beat itself
      // is really straight strumming read at the wrong speed
      var t1 = Math.round(l / 3), t2 = Math.round(2 * l / 3);
      if (acf[l] > 0 && Math.min(acf[t1], acf[t2]) > 0.7 * acf[l]) sc *= 0.7;
      score[l] = sc;
      if (sc > best) { best = sc; bestLag = l; bestComb = c; }
    }
    if (best <= 0) return null;
    // refine the lag using the highest multiple available
    var lag = bestLag;
    for (var mult = 4; mult >= 1; mult--) {
      var c0 = Math.round(lag * mult);
      if (c0 + 2 > top) continue;
      var pk = c0, r = Math.max(1, mult);
      for (i = c0 - r; i <= c0 + r; i++) if (i > 1 && acf[i] > acf[pk]) pk = i;
      var ya = acf[pk - 1], yb = acf[pk], yc = acf[pk + 1], den = ya - 2 * yb + yc;
      var off = den < 0 ? 0.5 * (ya - yc) / den : 0;
      if (off > 1) off = 1; if (off < -1) off = -1;
      lag = (pk + off) / mult;
      break;
    }
    return { period: lag / fr, bpm: 60 * fr / lag, conf: bestComb };
  };

  // Where do beats of period `per` (seconds) fall? Returns the time of the latest beat.
  P.findPhase = function (per, beats) {
    var pf = per * this.fr, best = -1, bestPhi = 0;
    var span = this.activityStart === null ? beats : Math.min(beats, Math.floor((this.head - this.activityStart) / pf) + 1);
    var vals = new Float32Array(Math.ceil(pf) + 1);
    for (var phi = 0; phi < pf; phi++) {
      var c = 0;
      for (var k = 0; k < span; k++) c += this.at(this.head - 2 - phi - k * pf);
      vals[phi] = c;
      if (c > best) { best = c; bestPhi = phi; }
    }
    var a = vals[(bestPhi - 1 + vals.length) % vals.length] || 0, b = vals[bestPhi], d = vals[bestPhi + 1] || 0;
    var den = a - 2 * b + d, off = den < 0 ? 0.5 * (a - d) / den : 0;
    if (off > 0.5) off = 0.5; if (off < -0.5) off = -0.5;
    return (this.head - 2 - bestPhi - off) / this.fr;
  };

  // Guess which beats start a bar. Returns the time of one downbeat.
  // Rule 1: the first thing the player strummed was beat 1.
  // Rule 2 (long phrases): the strongest beat position.
  P.findDownbeat = function (per, beatTime, bpb) {
    var pf = per * this.fr, b = beatTime * this.fr;
    if (this.activityStart !== null && (this.head - this.activityStart) < this.fr * 14) {
      var n = Math.round((b - this.activityStart) / pf);
      return (b - n * pf) / this.fr;
    }
    var acc = [], j;
    for (j = 0; j < bpb; j++) acc.push(0);
    for (j = 0; j < bpb * 4; j++) {
      var g = b - j * pf, m = 0;
      for (var d = -3; d <= 3; d++) m = Math.max(m, this.at(g + d));
      acc[j % bpb] += m;
    }
    var bi = 0;
    for (j = 1; j < bpb; j++) if (acc[j] > acc[bi]) bi = j;
    return (b - bi * pf) / this.fr;
  };

  // Call ~5 times a second while waiting for the player. Returns a lock
  // {period, beatTime, downbeatTime, level} once the groove is clear.
  P.tickListening = function (bpb) {
    var fr = this.fr;
    if (this.activityStart === null) { this.tentative = null; return null; }
    if (this.head - this.lastOnset > 2.2 * fr) { this.activityStart = null; this.hist = []; this.tentative = null; return null; }
    var est = this.estimateTempo(Math.max(this.activityStart - Math.round(0.2 * fr), this.listenFrom));
    if (!est) return null;
    this.tentative = est;
    this.hist.push(est.period);
    if (this.hist.length > 5) this.hist.shift();
    var span = (this.head - this.activityStart) / fr;
    if (this.hist.length < 5 || span < 3.2 || span < est.period * 6 || est.conf < 0.1) return null;
    var sorted = this.hist.slice().sort(function (a, b) { return a - b; }), med = sorted[2];
    if (sorted[4] / sorted[0] > 1.04) return null;
    var beatTime = this.findPhase(med, 8);
    // typical loudness while playing
    var n = Math.min(Math.round(span * fr), this.N - 2), arr = [];
    for (var i = 0; i < n; i += 4) arr.push(this.lev[(this.head - i) % this.N]);
    arr.sort(function (a, b) { return a - b; });
    return {
      period: med, beatTime: beatTime,
      downbeatTime: this.findDownbeat(med, beatTime, bpb),
      level: arr[Math.floor(arr.length * 0.6)] || this.level
    };
  };

  // While drums play: how far (seconds) are the player's recent onsets from
  // the grid (beats at beatTime + n*period)? Negative = player is early.
  P.phaseError = function (per, beatTime) {
    var fr = this.fr, pf = per * fr, hd = this.head - 2;
    var range = pf / 3;
    var b = beatTime * fr;
    var m = Math.ceil((b - (hd - range)) / pf);
    var tg = b - m * pf;                 // latest grid beat with room after it
    var sigma = pf / 7, best = 0, bestPhi = 0, raw = 0, K = 4;
    var lo = -Math.floor(range), hi = Math.floor(range);
    var vals = new Float32Array(hi - lo + 1);
    for (var phi = lo; phi <= hi; phi++) {
      var c = 0, w = 1;
      for (var k = 0; k < K; k++) { c += w * this.at(tg + phi - k * pf); w *= 0.8; }
      var z = phi / sigma, cw = c * Math.exp(-0.5 * z * z);
      vals[phi - lo] = cw;
      if (cw > best) { best = cw; bestPhi = phi; raw = c; }
    }
    if (best <= 0) return { e: 0, conf: 0 };
    var i = bestPhi - lo, off = 0;
    if (i > 0 && i < vals.length - 1) {
      var den = vals[i - 1] - 2 * vals[i] + vals[i + 1];
      if (den < 0) off = 0.5 * (vals[i - 1] - vals[i + 1]) / den;
      if (off > 0.5) off = 0.5; if (off < -0.5) off = -0.5;
    }
    var ref = this.scale || this.threshold() * 4;
    return { e: (bestPhi + off) / fr, conf: Math.min(1, raw / (ref * 1.2)) };
  };

  // Seconds since the last onset the tracker noticed.
  P.sinceOnset = function () { return (this.head - this.lastOnset) / this.fr; };

  if (typeof module !== 'undefined' && module.exports) module.exports = BeatTracker;
  else root.BeatTracker = BeatTracker;
})(typeof self !== 'undefined' ? self : this);

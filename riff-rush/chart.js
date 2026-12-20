// Riff Rush: listens to a song and turns it into notes to hit.
// Works in the browser (window.RiffChart) and in Node (module.exports) for tests.
(function (root) {
  'use strict';

  var N = 1024;      // samples per slice of sound
  var HOP = 512;     // step between slices

  function fft(re, im) {
    var n = re.length, i, j = 0, k, len;
    for (i = 1; i < n; i++) {
      var bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        var t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    for (len = 2; len <= n; len <<= 1) {
      var ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
      for (i = 0; i < n; i += len) {
        var cr = 1, ci = 0;
        for (k = 0; k < half; k++) {
          var a = i + k, b = a + half;
          var xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi;
          re[a] += xr; im[a] += xi;
          var ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }

  // Finds every moment where a new sound starts (a drum hit, a strum, a sung note).
  // channels: array of Float32Array. Returns {onsets:[[time, strength, pitch]...], bpm, duration}.
  async function analyze(channels, sampleRate, onProgress) {
    var len = channels[0].length;
    var frames = Math.max(0, Math.floor((len - N) / HOP));
    var win = new Float32Array(N), i, k, f;
    for (i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    var re = new Float32Array(N), im = new Float32Array(N);
    var half = N / 2, prev = new Float32Array(half);
    var flux = new Float32Array(frames), cent = new Float32Array(frames);
    var nch = channels.length;

    for (f = 0; f < frames; f++) {
      var off = f * HOP;
      for (i = 0; i < N; i++) {
        var s = 0;
        for (k = 0; k < nch; k++) s += channels[k][off + i];
        re[i] = s / nch * win[i]; im[i] = 0;
      }
      fft(re, im);
      var sum = 0, wsum = 0;
      for (k = 1; k < half; k++) {
        var mag = Math.log(1 + 40 * Math.sqrt(re[k] * re[k] + im[k] * im[k]));
        var d = mag - prev[k];
        prev[k] = mag;
        if (d > 0) { sum += d; wsum += d * Math.log(k); }
      }
      flux[f] = f ? sum : 0;
      cent[f] = sum > 0 ? wsum / sum : 0;
      if (f % 1500 === 0) {
        if (onProgress) onProgress(f / frames);
        await new Promise(function (r) { setTimeout(r, 0); });
      }
    }

    var total = 0;
    for (f = 0; f < frames; f++) total += flux[f];
    var mean = frames ? total / frames : 0;

    // A peak counts when it stands out from the sound just around it.
    var W = 16, onsets = [], run = 0;
    for (f = 0; f < Math.min(frames, W); f++) run += flux[f];
    for (f = 0; f < frames; f++) {
      var lo = Math.max(0, f - W), hi = Math.min(frames - 1, f + W);
      // running sum over [lo, hi]
      if (f > 0) {
        if (f + W < frames) run += flux[f + W];
        if (f - W - 1 >= 0) run -= flux[f - W - 1];
      } else {
        run = 0;
        for (i = lo; i <= hi; i++) run += flux[i];
      }
      var thr = run / (hi - lo + 1) * 1.35 + mean * 0.12;
      var v = flux[f];
      if (v <= thr || thr <= 0) continue;
      var isPeak = true;
      for (i = Math.max(0, f - 3); i <= Math.min(frames - 1, f + 3); i++) {
        if (flux[i] > v) { isPeak = false; break; }
      }
      if (!isPeak) continue;
      var t = (f * HOP + N / 2) / sampleRate;
      onsets.push([Math.round(t * 1000) / 1000, Math.round(v / thr * 100) / 100, Math.round(cent[f] * 100) / 100]);
    }

    // Tempo, used for the lines that roll down the track.
    var fps = sampleRate / HOP, best = 0, bestLag = 0;
    var minLag = Math.round(fps * 60 / 180), maxLag = Math.round(fps * 60 / 70);
    for (var lag = minLag; lag <= maxLag && lag < frames; lag++) {
      var acc = 0;
      for (f = lag; f < frames; f += 2) acc += flux[f] * flux[f - lag];
      if (acc > best) { best = acc; bestLag = lag; }
    }
    var bpm = bestLag ? Math.round(60 * fps / bestLag) : 120;
    if (onProgress) onProgress(1);
    return { onsets: onsets, bpm: bpm, duration: len / sampleRate };
  }

  var LEVELS = {
    easy:   { gap: 0.52, min: 1.25, lanes: 3, chord: 0,    hold: true },
    medium: { gap: 0.34, min: 1.12, lanes: 4, chord: 0,    hold: true },
    hard:   { gap: 0.22, min: 1.05, lanes: 4, chord: 0.12, hold: true },
    expert: { gap: 0.13, min: 1.0,  lanes: 4, chord: 0.2,  hold: true }
  };

  // Picks which sounds become notes and which lane each goes in.
  // Returns [{t: seconds, l: lane 0-3, d: hold length in seconds (0 = tap)}...]
  function makeChart(onsets, level, duration) {
    var L = LEVELS[level] || LEVELS.medium;
    var n = onsets.length, i, j;
    var order = [];
    for (i = 0; i < n; i++) if (onsets[i][1] >= L.min && onsets[i][0] > 1.2) order.push(i);
    order.sort(function (a, b) { return onsets[b][1] - onsets[a][1] || a - b; });
    var keep = new Uint8Array(n);
    // Strongest sounds get first pick; weaker ones too close to a kept note are dropped.
    for (var o = 0; o < order.length; o++) {
      i = order[o];
      var t = onsets[i][0], ok = true;
      for (j = i - 1; j >= 0 && t - onsets[j][0] < L.gap; j--) if (keep[j]) { ok = false; break; }
      for (j = i + 1; ok && j < n && onsets[j][0] - t < L.gap; j++) if (keep[j]) { ok = false; break; }
      if (ok) keep[i] = 1;
    }
    var sel = [];
    for (i = 0; i < n; i++) if (keep[i]) sel.push(onsets[i]);

    var strengths = sel.map(function (s) { return s[1]; }).sort(function (a, b) { return a - b; });
    var chordCut = L.chord ? strengths[Math.floor(strengths.length * (1 - L.chord))] : Infinity;

    var notes = [], lastLane = -1, repeat = 0;
    for (i = 0; i < sel.length; i++) {
      // Higher-pitched sounds go further right, compared with the notes around this one.
      var a = Math.max(0, i - 10), b = Math.min(sel.length - 1, i + 10), below = 0, same = 0;
      for (j = a; j <= b; j++) {
        if (sel[j][2] < sel[i][2]) below++;
        else if (sel[j][2] === sel[i][2]) same++;
      }
      var rank = (below + same * 0.5) / (b - a + 1);
      var lane = Math.min(L.lanes - 1, Math.floor(rank * L.lanes));
      if (lane === lastLane) {
        repeat++;
        if (repeat >= 3) {
          lane = lane + (lane === 0 ? 1 : lane === L.lanes - 1 ? -1 : (i % 2 ? 1 : -1));
          repeat = 0;
        }
      } else repeat = 0;
      lastLane = lane;

      var tt = sel[i][0];
      var next = i + 1 < sel.length ? sel[i + 1][0] : (duration || tt + 3);
      var gap = next - tt, hold = 0;
      var isChord = sel[i][1] >= chordCut && gap > 0.3;
      if (L.hold && !isChord && gap > 0.95 && sel[i][1] > 1.3) {
        hold = Math.min(gap - 0.4, 2.4);
        if (duration && tt + hold > duration - 0.2) hold = 0;
      }
      notes.push({ t: tt, l: lane, d: Math.round(hold * 100) / 100 });
      if (isChord) {
        var l2 = lane + 2 < L.lanes ? lane + 2 : lane - 2 >= 0 ? lane - 2 : (lane + 1) % L.lanes;
        notes.push({ t: tt, l: l2, d: 0 });
      }
    }
    return notes;
  }

  var api = { analyze: analyze, makeChart: makeChart, LEVELS: LEVELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RiffChart = api;
})(typeof self !== 'undefined' ? self : this);

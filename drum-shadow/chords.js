// Chord follower: turns the 12-note "chroma" from the microphone into a chord
// (root + major/minor), remembers which chord fell on which beat, and once the
// progression repeats, predicts the chord that is coming so the bass can land
// on it in time. Plain JavaScript; also used by the Node tests.
(function (root) {
  var NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

  function ChordTracker() {
    this.sm = new Float32Array(12);     // smoothed chroma
    this.low = new Float32Array(12);    // smoothed low-note chroma
    this.peak = 0;
    this.cur = -1;                      // chord id: root + 12 if minor; -1 = none
    this.votes = {};                    // beat number -> Float32Array(24) of votes
    this.first = null; this.last = null;
  }
  var P = ChordTracker.prototype;

  ChordTracker.label = function (id) { return id < 0 ? '' : NAMES[id % 12] + (id >= 12 ? 'm' : ''); };

  // New chroma frame (24 numbers), dt seconds since the previous one.
  // band (optional): 12 numbers, 1 where the band itself is sounding that note name;
  // discount: how much to distrust those notes (0 on headphones, about 0.7 on speakers).
  P.push = function (c, dt, band, discount) {
    this.band = band || null; this.discount = discount || 0;
    var a = 1 - Math.exp(-dt / 0.11), e = 0, i;
    for (i = 0; i < 12; i++) {
      this.sm[i] += a * (c[i] - this.sm[i]);
      this.low[i] += a * (c[12 + i] - this.low[i]);
      e += this.sm[i];
    }
    this.peak = Math.max(this.peak * Math.exp(-dt / 15), e);
    this.energy = e;
    // a new chord has to be heard a few times in a row before it replaces the old one
    var d = this.detect();
    if (d === this.cur || d < 0 || this.cur < 0) { this.cur = d; this.cand = -1; this.candN = 0; }
    else if (d === this.cand) { if (++this.candN >= ChordTracker.CONFIRM) { this.cur = d; this.cand = -1; this.candN = 0; } }
    else { this.cand = d; this.candN = 1; }
  };

  // Notes from a MIDI instrument count too.
  P.addNote = function (midiNote, vel) {
    var pc = midiNote % 12, w = (this.peak > 0 ? this.peak / 3 : 1) * (0.5 + vel);
    this.sm[pc] += w; if (midiNote < 60) this.low[pc] += w;
    var e = 0; for (var i = 0; i < 12; i++) e += this.sm[i];
    this.peak = Math.max(this.peak, e); this.energy = e;
    this.cur = this.detect();
  };

  P.detect = function () {
    if (!(this.energy > 0.02) || this.energy < 0.08 * this.peak) return -1;
    var c = this.sm, l = this.low, m = 0, ml = 1e-9, i, total = 0;
    if (this.band && this.discount > 0) {
      // The band's own sound comes back through the microphone, but it can only
      // ever contain the notes the band is playing. Trust those notes less, so a
      // new note from the player (a chord change) stands out.
      c = this.wc || (this.wc = new Float32Array(12)); l = this.wl || (this.wl = new Float32Array(12));
      for (i = 0; i < 12; i++) { var w = 1 - this.discount * this.band[i]; c[i] = this.sm[i] * w; l[i] = this.low[i] * w; }
    }
    for (i = 0; i < 12; i++) { if (c[i] > m) m = c[i]; if (l[i] > ml) ml = l[i]; total += c[i]; }
    var best = -1e9, bestId = -1;
    for (var q = 0; q < 2; q++) {
      for (var r = 0; r < 12; r++) {
        var third = c[(r + (q ? 3 : 4)) % 12], other = c[(r + (q ? 4 : 3)) % 12], fifth = c[(r + 7) % 12];
        var inChord = c[r] + third + fifth;
        var s = (inChord - 0.6 * other - 0.2 * (total - inChord - other)) / m + 0.3 * l[r] / ml;
        var id = r + q * 12;
        if (id === this.cur) s += this.discount > 0 ? ChordTracker.HOLD : 0.1;   // don't flicker
        if (s > best) { best = s; bestId = id; }
      }
    }
    return bestId;
  };

  // Note what was heard during beat number `beat` (weight: later in the beat counts more).
  P.vote = function (beat, weight) {
    if (this.cur < 0) return;
    var v = this.votes[beat] || (this.votes[beat] = new Float32Array(24));
    v[this.cur] += weight;
    if (this.first === null) this.first = beat;
    if (this.last === null || beat > this.last) {
      this.last = beat;
      delete this.votes[beat - 200];
    }
  };
  P.heard = function (beat) {
    var v = this.votes[beat]; if (!v) return -1;
    var b = 0; for (var i = 1; i < 24; i++) if (v[i] > v[b]) b = i;
    return v[b] > 0 ? b : -1;
  };
  P.forget = function () { this.votes = {}; this.first = this.last = null; this.loop = 0; };

  // How many beats long is the repeating progression? 0 = not known yet.
  P.findLoop = function (bpb) {
    if (this.last === null) return 0;
    var bars = [1, 2, 4, 8, 12, 16], end = this.last - 1;     // the newest beat is still filling in
    for (var k = 0; k < bars.length; k++) {
      var L = bars[k] * bpb, n = 0, same = 0, need = Math.max(Math.round((bars[k] <= 2 ? 2 : 1.5) * L), 2 * bpb);
      for (var b = end; b > end - need; b--) {
        var x = this.heard(b), y = this.heard(b - L);
        if (x < 0 || y < 0) continue;
        n++; if (x === y) same++;
      }
      if (n >= need * 0.75 && same / n >= 0.8) {
        // a one-bar "loop" is only a loop if the bar is one chord or really repeats; fine either way
        return L;
      }
    }
    return 0;
  };

  // Best guess for the chord on beat `beat` (may be in the future).
  // early = true when the note falls in the first half of the beat, before the
  // microphone could have told us what is being played there.
  P.chordAt = function (beat, early, bpb) {
    var now = this.heard(beat);
    if (now >= 0 && !early) return now;
    var L = this.loop = this.findLoop(bpb);
    if (L) {
      // what was played at this point of the loop the last few times round
      var tally = {}, top = -1, w = 3;
      for (var b = beat - L; b >= beat - 3 * L; b -= L, w--) {
        var h = this.heard(b); if (h < 0) continue;
        tally[h] = (tally[h] || 0) + w;
        if (top < 0 || tally[h] > tally[top]) top = h;
      }
      if (top >= 0) return top;
    }
    return now >= 0 ? now : this.cur;
  };

  ChordTracker.CONFIRM = 2;
  ChordTracker.HOLD = 0.15;     // extra trust in the current chord while the band is audible in the mic
  ChordTracker.NAMES = NAMES;
  if (typeof module !== 'undefined' && module.exports) module.exports = ChordTracker;
  else root.ChordTracker = ChordTracker;
})(typeof self !== 'undefined' ? self : this);

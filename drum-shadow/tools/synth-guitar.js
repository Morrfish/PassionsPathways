// Test helper: makes a strummed "guitar" signal (plucked-string model) so the
// tracker can be tested without a real instrument.
//   beats: array of beat times in seconds (may speed up / slow down)
//   pattern: strums per beat as positions 0..1 with loudness, e.g. [[0,1],[0.5,0.6]]
function strumTrack(sr, beats, pattern, opts) {
  opts = opts || {};
  var jitter = opts.jitter || 0, noise = opts.noise == null ? 0.001 : opts.noise;
  var rnd = mulberry(opts.seed || 1);
  var end = beats[beats.length - 1] + 2;
  var out = new Float32Array(Math.ceil(end * sr));
  var chords = opts.chords ? opts.chords.map(function (n) { return CHORDS[n]; }) :
    [[82.4, 123.5, 164.8, 207.7, 246.9, 329.6], [110, 164.8, 220, 277.2, 329.6], [146.8, 220, 293.7, 370], [98, 123.5, 146.8, 196, 246.9, 392]];
  for (var b = 0; b < beats.length - 1; b++) {
    var per = beats[b + 1] - beats[b];
    var chord = chords[Math.floor(b / (opts.beatsPerChord || 4)) % chords.length];
    for (var p = 0; p < pattern.length; p++) {
      if (opts.skip && rnd() < opts.skip && pattern[p][0] !== 0) continue;
      var t = beats[b] + pattern[p][0] * per + (rnd() - 0.5) * 2 * jitter;
      var vel = pattern[p][1] * (0.85 + 0.3 * rnd()) * (opts.gain || 0.25);
      var up = pattern[p][0] % 0.5 !== 0 || pattern[p][0] === 0.5;
      for (var s = 0; s < chord.length; s++) {
        var idx = up ? chord.length - 1 - s : s;
        pluck(out, sr, Math.max(0, t + s * 0.006), chord[idx] * (opts.detune || 1), vel / chord.length * 2.2, rnd);
      }
    }
  }
  for (var i = 0; i < out.length; i++) out[i] += (rnd() - 0.5) * 2 * noise;
  return out;
}
function pluck(out, sr, t, f, amp, rnd) {
  var n = Math.round(sr / f), buf = new Float32Array(n), i;
  for (i = 0; i < n; i++) buf[i] = (rnd() * 2 - 1);
  var start = Math.round(t * sr), len = Math.min(out.length - start, Math.round(sr * 0.9)), pos = 0, prev = 0;
  for (i = 0; i < len; i++) {
    var v = buf[pos];
    var nv = 0.5 * (v + prev) * 0.994;
    prev = v; buf[pos] = nv; pos = (pos + 1) % n;
    out[start + i] += v * amp;
  }
}
function mulberry(a) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function beatTimes(startBpm, endBpm, seconds, lead) {
  var t = lead || 1, out = [];
  while (t < seconds) {
    out.push(t);
    var bpm = startBpm + (endBpm - startBpm) * Math.min(1, Math.max(0, (t - 8) / Math.max(1, seconds - 12)));
    t += 60 / bpm;
  }
  return out;
}
function wav(samples, sr) {
  var b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36);
  b.writeUInt32LE(samples.length * 2, 40);
  for (var i = 0; i < samples.length; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return b;
}
// open-position guitar chords (string frequencies in Hz)
var CHORDS = {
  E: [82.4, 123.5, 164.8, 207.7, 246.9, 329.6], Em: [82.4, 123.5, 164.8, 196, 246.9, 329.6],
  A: [110, 164.8, 220, 277.2, 329.6], Am: [110, 164.8, 220, 261.6, 329.6],
  D: [146.8, 220, 293.7, 370], Dm: [146.8, 220, 293.7, 349.2],
  G: [98, 123.5, 146.8, 196, 246.9, 392], C: [130.8, 164.8, 196, 261.6, 329.6],
  F: [87.3, 130.8, 174.6, 220, 261.6, 349.2], Bm: [123.5, 185, 246.9, 293.7, 370]
};
var PATTERNS = {
  quarters: [[0, 1]],
  eighths: [[0, 1], [0.5, 0.6]],
  folk: [[0, 1], [0.5, 0.55], [0.75, 0.4]],
  sixteenths: [[0, 1], [0.25, 0.4], [0.5, 0.7], [0.75, 0.4]]
};
module.exports = { CHORDS: CHORDS, strumTrack: strumTrack, beatTimes: beatTimes, wav: wav, PATTERNS: PATTERNS };
if (require.main === module) {
  var a = process.argv;
  var bpm = +a[2] || 96, bpm2 = +a[3] || bpm, secs = +a[4] || 30, file = a[5] || 'strum.wav';
  require('fs').writeFileSync(file, wav(strumTrack(48000, beatTimes(bpm, bpm2, secs), PATTERNS[a[6] || 'eighths'], { jitter: 0.012 }), 48000));
}

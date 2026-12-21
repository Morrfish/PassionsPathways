// node drum-shadow/tools/test-feedback.js
// Closed-loop check: the band plays whatever chord it hears, and its own sound
// leaks back into the "microphone" on top of the guitar. Does the chord follower
// still notice when the guitarist changes chord?
var Flux = require('../onset-worklet.js'), Chords = require('../chords.js'), G = require('./synth-guitar.js');
var sr = 48000, HOP = Flux.CHROMA_HOP, fails = 0, DISC = process.env.DISC ? +process.env.DISC : 0;
if (process.env.OVER) Flux.Chroma.OVER = +process.env.OVER;
if (process.env.HOLD) Chords.HOLD = +process.env.HOLD;
if (process.env.CONFIRM) Chords.CONFIRM = +process.env.CONFIRM;
function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
function keyPitch(pc) { return 55 + ((pc % 12) - 7 + 12) % 12; }

function run(name, prog, opts) {
  var bpm = 100, per = 60 / bpm;
  var beats = G.beatTimes(bpm, bpm, 6 + prog.length * 4 * per * 3, 1);
  var gtr = G.strumTrack(sr, beats, G.PATTERNS.eighths, { chords: prog, jitter: 0.01, seed: 7, detune: opts.detune });
  var rms = 0, i; for (i = 0; i < gtr.length; i++) rms += gtr[i] * gtr[i]; rms = Math.sqrt(rms / gtr.length);
  if (opts.phoneMic) {   // small microphones hear little below about 200 Hz
    var a = Math.exp(-2 * Math.PI * 200 / sr), lp = 0;
    for (i = 0; i < gtr.length; i++) { lp += (1 - a) * (gtr[i] - lp); gtr[i] -= lp; }
  }
  var ch = new Flux.Chroma(sr), ct = new Chords(), block = new Float32Array(HOP), ref = new Float32Array(HOP);
  var band = new Float32Array(12), bandAge = new Float32Array(12).fill(9), playing = -1, right = 0, total = 0, lead = 0;
  for (var pos = 0; pos + HOP <= gtr.length; pos += HOP) {
    var notes = [];
    if (playing >= 0 && opts.leak > 0) {
      var r = playing % 12, third = playing >= 12 ? 3 : 4;
      notes = [[hz(keyPitch(r)), 1, 2], [hz(keyPitch(r + third)), 1, 2], [hz(keyPitch(r + 7)), 1, 2], [hz(40 + (r + 8) % 12), 1.5, 6]];
      // a lead guitar wandering over the pentatonic scale of the chord
      var scale = playing >= 12 ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9];
      if (Math.floor(pos / HOP) % 8 === 0) lead = scale[Math.floor(Math.random() * 5)];
      notes.push([hz(64 + (r + lead + 8) % 12), 1, 3]);
      [r, r + third, r + 7, r + lead].forEach(function (p) { bandAge[p % 12] = 0; });
    }
    for (i = 0; i < HOP; i++) {
      var v = gtr[pos + i], t = (pos + i) / sr, s = 0;
      for (var n = 0; n < notes.length; n++) for (var k = 1; k <= notes[n][2]; k++) s += notes[n][1] / k * Math.sin(2 * Math.PI * notes[n][0] * k * t);
      block[i] = v + s * opts.leak * rms * 0.45; ref[i] = s * 0.2;
    }
    for (i = 0; i < 12; i++) { band[i] = bandAge[i] < 0.3 ? 1 : 0; bandAge[i] += HOP / sr; }
    ch.feed(block, function (c) { ct.push(c, HOP / sr, band, opts.discount || 0); }, opts.noRef ? null : ref);
    playing = ct.cur;
    var bt = (pos / sr - beats[0]) / per, bi = Math.floor(bt);
    if (bi >= 4 && bi < beats.length - 2 && (bt / 4 - Math.floor(bt / 4)) > 0.3) {
      total++; if (Chords.label(ct.cur) === prog[Math.floor(bi / 4) % prog.length]) right++;
    }
  }
  var acc = right / total, ok = acc >= (opts.need || 0.85);
  if (!ok && !opts.info) fails++;
  console.log((opts.info ? 'info ' : ok ? 'ok   ' : 'FAIL ') + name + ': ' + (acc * 100).toFixed(0) + '% of the time on the right chord');
  return acc;
}
var P1 = ['G', 'D', 'Em', 'C'], P2 = ['Am', 'F', 'C', 'G'];
[0, 1, 2, 4].forEach(function (leak) {
  run('leak x' + leak + ', no fix      ', P1, { leak: leak, discount: 0, info: true, noRef: true });
  run('leak x' + leak + ', with fix    ', P1, { leak: leak, discount: DISC, need: leak > 1 ? 0.5 : 0.65, info: leak > 2 });
  run('leak x' + leak + ', fix, Am F C G', P2, { leak: leak, discount: DISC, need: leak > 1 ? 0.5 : 0.65, info: leak > 2 });
});
run('phone mic (no lows), leak x1', P1, { leak: 1, discount: DISC, phoneMic: true, need: 0.65 });
run('guitar 30 cents flat', P1, { leak: 0, detune: Math.pow(2, -30 / 1200) });
run('guitar 40 cents flat', P1, { leak: 0, detune: Math.pow(2, -40 / 1200), need: 0.8 });
run('guitar 30 cents sharp, phone mic, leak x1', P2, { leak: 1, discount: DISC, phoneMic: true, detune: Math.pow(2, 30 / 1200), need: 0.65 });
process.exit(fails ? 1 : 0);

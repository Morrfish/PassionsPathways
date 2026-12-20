// node drum-shadow/tools/test-chords.js
// Checks chord detection and progression prediction on synthetic strumming.
var Flux = require('../onset-worklet.js'), Chords = require('../chords.js'), G = require('./synth-guitar.js');
var sr = 48000, fails = 0, LAG = +process.env.LAG || 0.25;
function run(name, prog, bpm, pat, opts) {
  opts = opts || {};
  var beats = G.beatTimes(bpm, bpm, 8 + prog.length * 4 * 60 / bpm * 4.2, 1);
  var audio = G.strumTrack(sr, beats, G.PATTERNS[pat], { chords: prog, jitter: 0.01, seed: 5, noise: opts.noise });
  var ch = new Flux.Chroma(sr), ct = new Chords(), per = 60 / bpm, block = new Float32Array(128);
  var right = 0, total = 0, predRight = 0, predTotal = 0, wrong = {};
  var nextTick = 0;
  for (var pos = 0; pos + 128 <= audio.length; pos += 128) {
    for (var i = 0; i < 128; i++) block[i] = audio[pos + i];
    ch.feed(block, function (c) { ct.push(c, Flux.CHROMA_HOP / sr); });
    var t = pos / sr;
    if (t >= nextTick) {
      nextTick += 0.2;
      var th = t - LAG, hb = Math.floor((th - beats[0]) / per), frac = (th - beats[0]) / per - hb;
      if (hb < 0) continue;
      ct.vote(hb, frac * frac + 0.05);
      // what would the bass play on the NEXT beat's downbeat?
      var nb = Math.floor((t - beats[0]) / per) + 1;
      var truthNext = prog[Math.floor(nb / 4) % prog.length], guess = Chords.label(ct.chordAt(nb, true, 4));
      if (nb >= prog.length * 4 * 2.2 + 4) { predTotal++; if (guess === truthNext) predRight++; }
      var truth = prog[Math.floor(hb / 4) % prog.length], got = Chords.label(ct.heard(hb));
      if (frac > 0.6) { total++; if (got === truth) right++; else wrong[truth + '>' + got] = (wrong[truth + '>' + got] || 0) + 1; }
    }
  }
  var acc = right / total, pacc = predRight / (predTotal || 1);
  var ok = acc >= 0.85 && pacc >= 0.8;
  if (!ok) fails++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name + ': heard ' + (acc * 100).toFixed(0) + '% right, next-beat prediction ' + (pacc * 100).toFixed(0) + '% right, loop ' + ct.loop + ' beats ' + JSON.stringify(wrong));
}
run('G D Em C @100', ['G', 'D', 'Em', 'C'], 100, 'eighths');
run('Am F C G @120', ['Am', 'F', 'C', 'G'], 120, 'folk');
run('E A E A D A E E @90', ['E', 'A', 'E', 'A', 'D', 'A', 'E', 'E'], 90, 'eighths');
run('Dm G C Am @80 sixteenths', ['Dm', 'G', 'C', 'Am'], 80, 'sixteenths');
run('D Bm G A @140 quarters', ['D', 'Bm', 'G', 'A'], 140, 'quarters');
run('Em only @110', ['Em'], 110, 'eighths');
process.exit(fails ? 1 : 0);

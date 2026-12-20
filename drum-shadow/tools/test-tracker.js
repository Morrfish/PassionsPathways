// node drum-shadow/tools/test-tracker.js
// Checks the tracker on synthetic strumming: does it find the tempo, and does
// the drummer's grid stay with a player who speeds up or slows down?
var Flux = require('../onset-worklet.js'), Tracker = require('../tracker.js'), G = require('./synth-guitar.js');
var sr = 48000, fr = sr / Flux.HOP, fails = 0;

function run(name, bpm0, bpm1, pat, opts) {
  opts = opts || {};
  var secs = opts.secs || 40;
  var beats = G.beatTimes(bpm0, bpm1, secs);
  var audio = G.strumTrack(sr, beats, G.PATTERNS[pat], { jitter: opts.jitter == null ? 0.012 : opts.jitter, skip: opts.skip || 0, seed: opts.seed || 3, noise: opts.noise, gain: opts.gain });
  var an = new Flux(sr), tr = new Tracker(fr), g = 0;
  if (opts.center) tr.center = opts.center;
  var state = 'listen', sched = null, lockAt = null, lockBpm = null, errs = [], nextTick = 0;
  var kp = opts.kp == null ? 0.25 : opts.kp, ki = opts.ki == null ? 0.03 : opts.ki;
  var block = new Float32Array(128);
  for (var pos = 0; pos + 128 <= audio.length; pos += 128) {
    for (var i = 0; i < 128; i++) block[i] = audio[pos + i];
    an.feed(block, function (flux, rms) { g = Math.round((pos + 128) / Flux.HOP); tr.push(g, flux, rms); });
    var t = (pos + 128) / sr;
    if (t >= nextTick) {
      nextTick += 0.2;
      if (state === 'listen') {
        var L = tr.tickListening(4);
        if (L) { state = 'play'; sched = { period: L.period, beatTime: L.beatTime, down: L.downbeatTime }; lockAt = t; lockBpm = 60 / L.period; }
      } else {
        while (sched.beatTime < tr.now()) sched.beatTime += sched.period;
        var pe = tr.phaseError(sched.period, sched.beatTime);
        if (pe.conf > 0.25) { sched.beatTime += kp * pe.conf * pe.e; sched.period += ki * pe.conf * pe.e; }
        if (opts.maskGrid) { for (var q = 0; q < 2; q++) tr.maskAt(sched.beatTime + q * sched.period / 2); }
        // compare grid with the true beats (onset is seen ~1 hop + half window late)
        var near = beats.reduce(function (a, b) { return Math.abs(b - sched.beatTime) < Math.abs(a - sched.beatTime) ? b : a; });
        if (near < beats[beats.length - 2]) errs.push(sched.beatTime - near);
      }
    }
  }
  var tail = errs.slice(Math.floor(errs.length / 4));
  var mean = tail.reduce(function (a, b) { return a + b; }, 0) / (tail.length || 1);
  var worst = tail.reduce(function (a, b) { return Math.max(a, Math.abs(b - mean)); }, 0);
  var firstBeat = beats[0];
  var downErr = sched ? Math.abs((((sched.down - firstBeat) / (60 / bpm0)) % 4 + 4.5) % 4 - 0.5) : 9;
  var okTempo = lockBpm && Math.abs(lockBpm / (bpm0 * (opts.mult || 1)) - 1) < 0.03;
  var ok = okTempo && worst < (opts.tol || 0.04) && (opts.noDown || downErr < 0.3);
  if (!ok) fails++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name + ': locked ' + (lockBpm ? lockBpm.toFixed(1) : '-') + ' bpm (true ' + bpm0 + ') after ' +
    (lockAt ? (lockAt - firstBeat).toFixed(1) : '-') + 's, offset ' + (mean * 1000).toFixed(0) + 'ms, worst drift ' + (worst * 1000).toFixed(0) + 'ms, end bpm ' +
    (sched ? (60 / sched.period).toFixed(1) : '-') + ' (true ' + bpm1 + '), downbeat err ' + downErr.toFixed(2));
}

run('eighths 96', 96, 96, 'eighths');
run('quarters 120', 120, 120, 'quarters');
run('folk 80', 80, 80, 'folk');
run('sixteenths 70 (ballad style)', 70, 70, 'sixteenths', { center: 72 });
run('eighths 140', 140, 140, 'eighths');
run('eighths 60 (ballad style)', 60, 60, 'eighths', { center: 72 });
run('eighths 170 (punk style)', 170, 170, 'eighths', { center: 165 });
run('folk 110 sloppy', 110, 110, 'folk', { jitter: 0.03, skip: 0.2, tol: 0.06, noDown: true });
run('speeds up 100->116', 100, 116, 'eighths');
run('slows down 120->100', 120, 100, 'folk');
run('quiet + noisy 90', 90, 90, 'eighths', { gain: 0.03, noise: 0.004 });
run('speeds up, drums masked', 100, 112, 'eighths', { maskGrid: true, tol: 0.08 });

// silence must not lock
(function () {
  var an = new Flux(sr), tr = new Tracker(fr), locked = false, rnd = Math.random;
  var block = new Float32Array(128);
  for (var pos = 0; pos < sr * 20; pos += 128) {
    for (var i = 0; i < 128; i++) block[i] = (rnd() - 0.5) * 0.004;
    an.feed(block, function (f, r) { tr.push(Math.round((pos + 128) / Flux.HOP), f, r); });
    if (pos % 9600 === 0 && tr.tickListening(4)) locked = true;
  }
  if (locked) fails++;
  console.log((locked ? 'FAIL ' : 'ok   ') + 'room noise does not start the drums (noise est ' + tr.noise.toFixed(2) + ', thr ' + tr.threshold().toFixed(2) + ')');
})();
process.exit(fails ? 1 : 0);

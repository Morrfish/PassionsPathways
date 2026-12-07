#!/usr/bin/env node
/*
 * Checks category data files and plays every character against the engine.
 *   node tools/validate.js                 (all files in data/)
 *   node tools/validate.js data/pokemon.js (one file)
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var dir = path.join(__dirname, '..');
vm.runInThisContext(fs.readFileSync(path.join(dir, 'js/engine.js'), 'utf8'));
var TQ = globalThis.TQ;

var files = process.argv.slice(2);
if (!files.length) {
  files = fs.readdirSync(path.join(dir, 'data')).filter(function (f) { return /\.js$/.test(f); })
    .map(function (f) { return path.join(dir, 'data', f); });
}
files.forEach(function (f) { vm.runInThisContext(fs.readFileSync(path.resolve(f), 'utf8'), { filename: f }); });

// Small seeded random so results repeat.
function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

function play(cat, target, noise, r) {
  var g = new TQ.Game(cat, [], r);
  for (var turn = 0; turn < 60; turn++) {
    if (g.readyToGuess()) {
      var guess = g.ranked()[0];
      if (!guess) return { ok: false, q: g.questionCount() };
      if (guess.name === target.name) return { ok: true, q: g.questionCount(), guesses: g.guesses + 1 };
      g.reject(guess.name);
      if (g.questionCount() >= cat.maxQuestions && g.guesses >= 3) return { ok: false, q: g.questionCount(), wrong: guess.name };
      continue;
    }
    var q = g.nextQuestion();
    var v = target.v[q];
    var s = v === 0.5 ? (r() < 0.5 ? 1 : 0) : v;
    if (r() < noise) s = 1 - s;
    g.answer(q, s);
  }
  return { ok: false, q: g.questionCount() };
}

var bad = 0;
TQ.categories.forEach(function (cat) {
  var qkeys = Object.keys(cat.questions);
  console.log('\n=== ' + cat.name + ' (' + cat.list.length + ' characters, ' + qkeys.length + ' questions) ===');
  cat.errors.forEach(function (e) { console.log('  ERROR ' + e); bad++; });

  qkeys.forEach(function (k) {
    var n = cat.list.filter(function (c) { return c.v[k] > 0; }).length;
    if (n === 0) { console.log('  WARN question "' + k + '" is YES for nobody'); }
    if (n === cat.list.length) { console.log('  WARN question "' + k + '" is YES for everybody'); }
  });

  // Pairs that are too alike to tell apart reliably.
  var close = [];
  for (var i = 0; i < cat.list.length; i++) {
    for (var j = i + 1; j < cat.list.length; j++) {
      var a = cat.list[i], b = cat.list[j], d = 0;
      qkeys.forEach(function (k) { if (a.v[k] !== 0.5 && b.v[k] !== 0.5 && a.v[k] !== b.v[k]) d++; });
      if (d < 2) close.push(a.name + ' / ' + b.name + ' (differ on ' + d + ')');
    }
  }
  close.forEach(function (c) { console.log('  TOO SIMILAR ' + c); bad++; });

  var r = rng(7), perfect = 0, noisy = 0, qs = 0, fails = [];
  cat.list.forEach(function (c) {
    var p = play(cat, c, 0, r);
    if (p.ok) { perfect++; qs += p.q; } else fails.push(c.name);
    for (var t = 0; t < 4; t++) if (play(cat, c, 0.08, r).ok) noisy++;
  });
  console.log('  Perfect answers: ' + perfect + '/' + cat.list.length + ' guessed, average ' + (qs / Math.max(1, perfect)).toFixed(1) + ' questions');
  console.log('  With 8% wrong answers: ' + Math.round(100 * noisy / (cat.list.length * 4)) + '% guessed');
  if (fails.length) { console.log('  MISSED with perfect answers: ' + fails.join(', ')); bad += fails.length; }
});
console.log(bad ? '\n' + bad + ' problem(s) found.' : '\nAll good.');
process.exitCode = bad ? 1 : 0;

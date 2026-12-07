/*
 * Mind Reader 20 Questions — guessing engine.
 *
 * Each category file (data/*.js) calls TQ.addCategory({...}).
 * A character's trait string lists the questions it answers YES to.
 * Every question not listed is NO. Put "?" before a trait (e.g. "?flies")
 * when the answer could honestly go either way.
 *
 * The engine keeps a score for every character. Answers raise or lower the
 * scores (a wrong answer only lowers a score, it never rules anyone out
 * for good), and the next question is the one expected to tell the
 * remaining characters apart best.
 */
(function (root) {
  'use strict';

  var categories = [];
  var ANSWERS = { yes: 1, probably: 0.75, unknown: 0.5, probnot: 0.25, no: 0 };

  function parseTraits(str) {
    return String(str || '').trim().split(/\s+/).filter(Boolean);
  }

  function addCategory(def) {
    var qkeys = Object.keys(def.questions);
    var errors = [];
    var list = [];
    Object.keys(def.characters).forEach(function (name) {
      var v = {};
      qkeys.forEach(function (k) { v[k] = 0; });
      parseTraits(def.characters[name]).forEach(function (t) {
        var maybe = t.charAt(0) === '?';
        var k = maybe ? t.slice(1) : t;
        if (!Object.prototype.hasOwnProperty.call(def.questions, k)) {
          errors.push(name + ': unknown trait "' + k + '"');
          return;
        }
        v[k] = maybe ? 0.5 : 1;
      });
      list.push({ name: name, v: v });
    });
    def.list = list;
    def.errors = errors;
    def.maxQuestions = def.maxQuestions || 20;
    categories.push(def);
    return def;
  }

  // How likely an answer s is, if the true value for the character is v.
  // Never zero, so one mistaken answer can be recovered from.
  function likelihood(s, v) {
    return Math.max(0.03, 1 - Math.abs(s - v) * 0.97);
  }

  function entropy(ws) {
    var sum = 0, h = 0, i;
    for (i = 0; i < ws.length; i++) sum += ws[i];
    if (sum <= 0) return 0;
    for (i = 0; i < ws.length; i++) {
      if (ws[i] > 0) { var p = ws[i] / sum; h -= p * Math.log(p); }
    }
    return h;
  }

  /*
   * learned: [{ name, ans: { questionKey: answerValue } }] from the player's
   * own games. A learned name that matches a built-in character corrects
   * those answers; a new name becomes a new character (unknown elsewhere).
   */
  function Game(cat, learned, rng) {
    this.cat = cat;
    this.rng = rng || Math.random;
    this.qkeys = Object.keys(cat.questions);
    var byName = {};
    this.cands = cat.list.map(function (c) {
      var o = { name: c.name, v: Object.assign({}, c.v), w: 1, learned: false };
      byName[c.name.toLowerCase()] = o;
      return o;
    });
    var self = this;
    (learned || []).forEach(function (L) {
      var o = byName[String(L.name).toLowerCase()];
      if (!o) {
        o = { name: L.name, v: {}, w: 1, learned: true };
        self.qkeys.forEach(function (k) { o.v[k] = 0.5; });
        self.cands.push(o);
        byName[L.name.toLowerCase()] = o;
      }
      Object.keys(L.ans || {}).forEach(function (k) {
        if (k in o.v) o.v[k] = L.ans[k];
      });
    });
    this.asked = [];        // [{ q, s }]
    this.snapshots = [];    // weights before each answer, for undo
    this.rejected = {};     // names guessed wrong this game
    this.guesses = 0;
  }

  Game.prototype.active = function () {
    var r = this.rejected;
    return this.cands.filter(function (c) { return !r[c.name]; });
  };

  Game.prototype.ranked = function () {
    var act = this.active();
    var sum = act.reduce(function (a, c) { return a + c.w; }, 0) || 1;
    return act.map(function (c) { return { name: c.name, p: c.w / sum, cand: c }; })
      .sort(function (a, b) { return b.p - a.p; });
  };

  Game.prototype.questionCount = function () { return this.asked.length; };

  Game.prototype.isAsked = function (q) {
    return this.asked.some(function (a) { return a.q === q; });
  };

  // Expected information gain of every unasked question.
  Game.prototype.scoreQuestions = function () {
    var act = this.active();
    var ws = act.map(function (c) { return c.w; });
    var sum = ws.reduce(function (a, b) { return a + b; }, 0);
    if (!sum) return [];
    var h0 = entropy(ws);
    var self = this, out = [];
    this.qkeys.forEach(function (q) {
      if (self.isAsked(q)) return;
      var yes = [], no = [], pYes = 0;
      act.forEach(function (c) {
        var v = c.v[q];
        pYes += (c.w / sum) * v;
        yes.push(c.w * likelihood(1, v));
        no.push(c.w * likelihood(0, v));
      });
      var gain = h0 - (pYes * entropy(yes) + (1 - pYes) * entropy(no));
      out.push({ q: q, gain: gain, pYes: pYes });
    });
    return out.sort(function (a, b) { return b.gain - a.gain; });
  };

  // The next question: one of the best few, so games don't all play the same.
  Game.prototype.nextQuestion = function () {
    var scored = this.scoreQuestions();
    if (!scored.length || scored[0].gain < 0.01) return null;
    var best = scored[0].gain;
    var top = scored.filter(function (s) { return s.gain >= best * 0.92; }).slice(0, 3);
    return top[Math.floor(this.rng() * top.length)].q;
  };

  Game.prototype.answer = function (q, s) {
    this.snapshots.push(this.cands.map(function (c) { return c.w; }));
    this.cands.forEach(function (c) { c.w *= likelihood(s, c.v[q]); });
    var max = Math.max.apply(null, this.cands.map(function (c) { return c.w; }));
    if (max > 0) this.cands.forEach(function (c) { c.w /= max; });
    this.asked.push({ q: q, s: s });
  };

  Game.prototype.undo = function () {
    if (!this.asked.length) return null;
    var ws = this.snapshots.pop();
    this.cands.forEach(function (c, i) { c.w = ws[i]; });
    return this.asked.pop();
  };

  // Should the game guess now instead of asking another question?
  Game.prototype.readyToGuess = function () {
    var r = this.ranked();
    if (!r.length) return false;
    if (this.questionCount() >= this.cat.maxQuestions) return true;
    if (r[0].p >= 0.85 && this.questionCount() >= 3) return true;
    return this.nextQuestion() === null;
  };

  Game.prototype.reject = function (name) {
    this.rejected[name] = true;
    this.guesses++;
  };

  Game.prototype.answersMap = function () {
    var m = {};
    this.asked.forEach(function (a) { if (a.s !== 0.5) m[a.q] = a.s; });
    return m;
  };

  // Turns a character back into a data-file line: 'Name': 'trait ?trait'
  function traitLine(cat, name, v) {
    var parts = [];
    Object.keys(cat.questions).forEach(function (k) {
      var x = v[k];
      if (x === undefined) return;
      if (x >= 0.75) parts.push(k);
      else if (x > 0.25 && x < 0.75) parts.push('?' + k);
    });
    return "'" + name.replace(/'/g, "\\'") + "': '" + parts.join(' ') + "',";
  }

  root.TQ = {
    categories: categories,
    addCategory: addCategory,
    Game: Game,
    ANSWERS: ANSWERS,
    likelihood: likelihood,
    traitLine: traitLine
  };
})(typeof window !== 'undefined' ? window : globalThis);

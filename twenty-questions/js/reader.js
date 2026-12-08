/*
 * The Mind Reader's face: a 12-frame sprite strip (img/mind-reader-sprite.webp).
 * Frames, left to right:
 *   0 smile   1 talk (small)   2 talk (open)   3 "oo"   4 grin   5 calm
 *   6 eyes half shut   7 eyes shut   8 suspicious   9 "ah"   10 wink   11 shocked
 */
(function () {
  'use strict';
  var F = { smile: 0, talkA: 1, talkB: 2, oo: 3, grin: 4, calm: 5, half: 6, closed: 7, hmm: 8, ah: 9, wink: 10, shock: 11 };
  var MOUTH = ['talkA', 'talkB', 'oo', 'talkA', 'ah', 'talkB', 'smile'];
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function Reader(el) {
    this.el = el;
    el.classList.add('reader');
    el.setAttribute('aria-hidden', 'true');
    this.base = 'smile';
    this.seq = [];
    this.busy = false;
    this.show('smile');
    this.blink();
  }

  Reader.prototype.show = function (name) {
    this.el.style.backgroundPosition = (F[name] / 11 * 100) + '% 0';
  };

  Reader.prototype.stop = function () {
    this.seq.forEach(clearTimeout);
    this.seq = [];
    this.busy = false;
  };

  // Plays frames one after another, then goes back to the resting face.
  Reader.prototype.play = function (frames, ms) {
    var self = this;
    this.stop();
    this.busy = true;
    frames.forEach(function (f, i) {
      self.seq.push(setTimeout(function () { self.show(f); }, i * ms));
    });
    this.seq.push(setTimeout(function () { self.busy = false; self.show(self.base); }, frames.length * ms));
  };

  // Resting face: smile, grin, calm, hmm, wink, shock…
  Reader.prototype.mood = function (name) {
    this.base = name;
    if (!this.busy) this.show(name);
  };

  // Moves her mouth for about as long as it takes to read the text.
  Reader.prototype.talk = function (text) {
    if (still) return;
    var n = Math.max(5, Math.min(18, Math.round(String(text || '').length / 3.2)));
    var frames = [];
    for (var i = 0; i < n; i++) frames.push(MOUTH[Math.floor(Math.random() * MOUTH.length)]);
    this.play(frames, 115);
  };

  // Closes her eyes to "think".
  Reader.prototype.think = function () {
    if (!still) this.play(['half', 'closed', 'closed', 'closed', 'half'], 90);
  };

  Reader.prototype.blink = function () {
    var self = this;
    setTimeout(function () {
      var open = ['wink', 'shock'].indexOf(self.base) < 0;
      if (!self.busy && open && !still && self.el.offsetParent) self.play(['half', 'closed', 'half'], 70);
      self.blink();
    }, 2200 + Math.random() * 3200);
  };

  window.MindReader = Reader;
})();

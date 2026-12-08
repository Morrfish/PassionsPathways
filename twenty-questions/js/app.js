/* Mind Reader 20 Questions — screens and game flow. */
(function () {
  'use strict';

  var TQ = window.TQ;
  var $ = function (id) { return document.getElementById(id); };
  var STORE = 'mindreader20.';
  var MAX_END_GUESSES = 3;   // guesses allowed once the 20 questions are used up

  var cat = null;            // current category
  var game = null;           // current TQ.Game
  var currentQ = null;       // key of the question on screen
  var lastGuess = null;
  var lastAnswer = null;
  // The Mind Reader's animated face on each screen.
  var R = {};
  ['ready', 'ask', 'guess', 'win', 'lose'].forEach(function (k) { R[k] = new window.MindReader($('reader-' + k)); });
  var endGuesses = 0;

  // ---------- saved data ----------
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(STORE + key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function save(key, v) {
    try { localStorage.setItem(STORE + key, JSON.stringify(v)); } catch (e) { /* private mode */ }
  }
  function learned(c) { return load('learned.' + c.id, []); }
  function stats(c) { return load('stats.' + c.id, { me: 0, you: 0 }); }
  function addStat(who) { var s = stats(cat); s[who]++; save('stats.' + cat.id, s); }

  // ---------- screens ----------
  function show(name) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('active'); });
    $('screen-' + name).classList.add('active');
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('[data-go]').forEach(function (b) {
    b.addEventListener('click', function () { goHome(); });
  });
  function goHome() { game = null; renderHome(); show('home'); }

  function setTheme(c) {
    document.documentElement.style.setProperty('--cat', c ? c.color : '#8b5cf6');
  }

  // ---------- pictures ----------
  // Saved copy in pics/ first (data/pictures.js), web link second (data/images.js).
  function picUrl(c, name) {
    var saved = (TQ.pictures || {})[c.id], web = (TQ.images || {})[c.id];
    return (saved && saved[name]) || (web && web[name]) || null;
  }

  // Loads a picture, trying once more if the site is busy. Calls back with the <img> or null.
  var picCache = {};
  function loadPic(url, done) {
    if (!url) return done(null);
    if (picCache[url] === 'bad') return done(null);
    var tries = 0;
    (function attempt() {
      var img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.onload = function () { picCache[url] = 'ok'; done(img); };
      img.onerror = function () {
        if (++tries < 2) setTimeout(attempt, 900);
        else { picCache[url] = 'bad'; done(null); }
      };
      img.src = tries ? url + (url.indexOf('?') < 0 ? '?' : '&') + 'r=' + tries : url;
    })();
  }

  // Puts a character's picture in a .portrait box; keeps the crystal ball if there is none.
  function showPortrait(box, name) {
    var orb = box.querySelector('.orb');
    var old = box.querySelector('img');
    if (old) old.remove();
    orb.hidden = false;
    box.classList.remove('has-pic');
    var url = picUrl(cat, name);
    box.dataset.want = name;
    loadPic(url, function (img) {
      if (!img || box.dataset.want !== name) return;
      img.alt = name;
      img.className = 'pic' + (cat.id === 'pokemon' ? ' art' : '');
      orb.hidden = true;
      box.classList.add('has-pic');
      box.appendChild(img);
    });
  }

  function thumb(c, name) {
    var url = picUrl(c, name);
    return '<span class="thumb">' + (url ? '<img src="' + esc(url) + '" referrerpolicy="no-referrer" loading="lazy" alt="" onerror="this.remove()">' : '') +
      '<span>' + esc(name) + '</span></span>';
  }

  // ---------- home ----------
  function renderHome() {
    setTheme(null);
    var grid = $('cat-grid');
    grid.innerHTML = '';
    TQ.categories.forEach(function (c) {
      var n = c.list.length + learned(c).filter(function (L) { return !isBuiltin(c, L.name); }).length;
      var s = stats(c);
      var b = document.createElement('button');
      b.className = 'cat-card';
      b.style.setProperty('--c', c.color);
      var faces = c.list.filter(function (x) { return picUrl(c, x.name); })
        .sort(function () { return Math.random() - 0.5; }).slice(0, 3)
        .map(function (x) {
          return '<img src="' + esc(picUrl(c, x.name)) + '" referrerpolicy="no-referrer" loading="lazy" alt="" onerror="this.remove()"' +
            (c.id === 'pokemon' ? ' class="art"' : '') + '>';
        }).join('');
      b.innerHTML = '<span class="cat-faces">' + faces + '</span>' +
        '<span class="cat-icon">' + c.icon + '</span>' +
        '<span class="cat-name">' + esc(c.name) + '</span>' +
        '<span class="cat-count">' + n + ' characters</span>' +
        (s.me || s.you ? '<span class="cat-score">Me ' + s.me + ' · You ' + s.you + '</span>' : '');
      b.addEventListener('click', function () { pickCategory(c); });
      grid.appendChild(b);
    });
  }

  function isBuiltin(c, name) {
    name = String(name).toLowerCase();
    return c.list.some(function (x) { return x.name.toLowerCase() === name; });
  }

  function pickCategory(c) {
    cat = c;
    setTheme(c);
    $('ready-title').textContent = 'Think of a ' + c.thing + '…';
    $('ready-blurb').textContent = c.blurb || '';
    show('ready');
    R.ready.mood('smile');
    R.ready.talk($('ready-title').textContent + ' ' + (c.blurb || ''));
  }

  // ---------- playing ----------
  function startGame() {
    game = new TQ.Game(cat, learned(cat));
    endGuesses = 0;
    ['ask-cat', 'guess-cat'].forEach(function (id) { $(id).textContent = cat.icon + ' ' + cat.name; });
    $('guess-icon').textContent = cat.icon;
    lastAnswer = null;
    R.ask.mood('smile');
    renderProgress();
    step();
  }

  function step() {
    var top = game.ranked()[0];
    if (top && top.p > 0.4) loadPic(picUrl(cat, top.name), function () {});
    if (game.readyToGuess()) return guess();
    var q = game.nextQuestion();
    if (!q) return guess();
    showQuestion(q);
  }

  function showQuestion(key) {
    currentQ = key;
    var n = game.questionCount() + 1;
    $('qnum').textContent = 'Question ' + n + ' of ' + cat.maxQuestions;
    var el = $('question');
    el.classList.remove('pop');
    void el.offsetWidth;
    el.textContent = cat.questions[currentQ];
    el.classList.add('pop');
    $('btn-undo').style.visibility = game.questionCount() ? 'visible' : 'hidden';
    renderProgress();
    show('ask');
    // Her face follows how sure she is.
    var top = game.ranked()[0];
    R.ask.mood(lastAnswer === 'unknown' ? 'hmm' : top && top.p > 0.45 ? 'grin' : top && top.p < 0.05 && n > 6 ? 'calm' : 'smile');
    var text = cat.questions[currentQ];
    if (lastAnswer) {
      // eyes shut to "read your mind", then ask
      R.ask.think();
      setTimeout(function () { if (currentQ === key) R.ask.talk(text); }, 480);
    } else {
      R.ask.talk(text);
    }
  }

  function renderProgress() {
    var p = $('progress');
    var n = game ? game.questionCount() : 0;
    var html = '';
    for (var i = 0; i < cat.maxQuestions; i++) html += '<i class="' + (i < n ? 'done' : '') + '"></i>';
    p.innerHTML = html;
  }

  function answer(a) {
    if (!game || !currentQ || !$('screen-ask').classList.contains('active')) return;
    game.answer(currentQ, TQ.ANSWERS[a]);
    currentQ = null;
    lastAnswer = a;
    step();
  }

  function guess() {
    var r = game.ranked();
    if (!r.length) return stumped();
    lastGuess = r[0];
    var leads = ['I think I know…', 'Hmm, let me guess…', 'My crystal ball says…', 'Is this it?'];
    $('guess-lead').textContent = game.guesses ? 'Okay, how about…' : leads[Math.floor(Math.random() * leads.length)];
    $('guess-name').textContent = lastGuess.name;
    showPortrait($('guess-pic'), lastGuess.name);
    show('guess');
    R.guess.mood(game.guesses ? 'hmm' : 'grin');
    R.guess.talk($('guess-lead').textContent);
  }

  function guessRight() {
    addStat('me');
    var L = learned(cat), name = lastGuess.name;
    // Fill in what we now know about a character the player taught us.
    if (!isBuiltin(cat, name)) rememberAnswers(L, name, game.answersMap(), false);
    $('win-name').textContent = name;
    showPortrait($('win-pic'), name);
    var q = game.questionCount();
    $('win-sub').textContent = 'I got it in ' + q + ' question' + (q === 1 ? '' : 's') +
      (game.guesses ? ' and ' + (game.guesses + 1) + ' guesses.' : '!');
    confetti();
    show('win');
    R.win.mood('wink');
    R.win.talk('I read your mind!');
  }

  function guessWrong() {
    game.reject(lastGuess.name);
    if (game.questionCount() >= cat.maxQuestions) {
      endGuesses++;
      if (endGuesses >= MAX_END_GUESSES || !game.ranked().length) return stumped();
      return guess();
    }
    step();
  }

  function stumped() {
    addStat('you');
    var dl = $('teach-list');
    dl.innerHTML = '';
    game.cands.map(function (c) { return c.name; }).sort().forEach(function (n) {
      var o = document.createElement('option'); o.value = n; dl.appendChild(o);
    });
    $('teach-input').value = '';
    $('teach-msg').hidden = true;
    $('teach-form').hidden = false;
    var close = game.ranked().slice(0, 4).map(function (r) { return thumb(cat, r.name); });
    var rejected = Object.keys(game.rejected).map(function (n) { return thumb(cat, n); });
    var bits = [];
    if (rejected.length) bits.push('<p>I guessed:</p><div class="thumbs">' + rejected.join('') + '</div>');
    if (close.length) bits.push('<p>I was also wondering about:</p><div class="thumbs">' + close.join('') + '</div>');
    $('closest').innerHTML = bits.join('');
    show('lose');
    R.lose.mood('shock');
    setTimeout(function () { R.lose.mood('ah'); R.lose.talk('You stumped me! Who were you thinking of?'); }, 1400);
    setTimeout(function () { $('teach-input').focus(); }, 50);
  }

  /*
   * Saves the player's answers for a character. For a built-in character we
   * only keep answers that disagree with the data (so the game learns how
   * this player sees them); for a new character we keep everything.
   */
  function rememberAnswers(L, name, ans, onlyDifferences) {
    var lower = name.toLowerCase();
    var entry = L.filter(function (x) { return x.name.toLowerCase() === lower; })[0];
    if (!entry) { entry = { name: name, ans: {} }; L.push(entry); }
    var base = cat.list.filter(function (x) { return x.name.toLowerCase() === lower; })[0];
    Object.keys(ans).forEach(function (k) {
      if (onlyDifferences && base && Math.abs(base.v[k] - ans[k]) < 0.75) return;
      entry.ans[k] = ans[k];
    });
    if (onlyDifferences && !Object.keys(entry.ans).length) L.splice(L.indexOf(entry), 1);
    save('learned.' + cat.id, L);
    return entry;
  }

  function teach(e) {
    e.preventDefault();
    var name = $('teach-input').value.trim().replace(/\s+/g, ' ');
    if (!name) return;
    // Match the spelling of a character we already know.
    var known = game.cands.filter(function (c) { return c.name.toLowerCase() === name.toLowerCase(); })[0];
    if (known) name = known.name;
    var builtin = isBuiltin(cat, name);
    rememberAnswers(learned(cat), name, game.answersMap(), builtin);
    var msg = $('teach-msg');
    if (builtin) {
      msg.textContent = 'Ah, ' + name + '! I know them, but your answers surprised me. I\'ll remember how you answered.';
    } else if (known) {
      msg.textContent = 'Got it! I\'ve learned more about ' + name + '.';
    } else {
      msg.textContent = 'Thanks! ' + name + ' is new to me. I\'ll remember them next time.';
    }
    msg.hidden = false;
    R.lose.mood('smile');
    R.lose.talk(msg.textContent);
    $('teach-form').hidden = true;
  }

  function quit() {
    if (game && game.questionCount() > 0 && !confirm('Quit this game?')) return;
    goHome();
  }

  function undo() {
    if (!game || !game.questionCount()) return;
    // Put the undone question back on screen.
    var a = game.undo();
    lastAnswer = null;
    showQuestion(a.q);
  }

  // ---------- taught list ----------
  function renderTaught() {
    var box = $('taught-list');
    box.innerHTML = '';
    var any = false;
    TQ.categories.forEach(function (c) {
      var L = learned(c);
      if (!L.length) return;
      any = true;
      var sec = document.createElement('div');
      sec.className = 'taught-cat';
      sec.style.setProperty('--c', c.color);
      sec.innerHTML = '<h3>' + c.icon + ' ' + esc(c.name) + '</h3>';
      L.forEach(function (entry, i) {
        var builtin = isBuiltin(c, entry.name);
        var g = new TQ.Game(c, [entry]);
        var cand = g.cands.filter(function (x) { return x.name.toLowerCase() === entry.name.toLowerCase(); })[0];
        var row = document.createElement('div');
        row.className = 'taught-row';
        row.innerHTML = '<div><b>' + esc(entry.name) + '</b> <span class="muted">' +
          (builtin ? '(your answers for a character I know)' : '(new)') + '</span></div>' +
          '<code>' + esc(TQ.traitLine(c, cand.name, cand.v)) + '</code>';
        var copy = document.createElement('button');
        copy.className = 'small-btn'; copy.textContent = 'Copy line';
        copy.onclick = function () {
          var t = TQ.traitLine(c, cand.name, cand.v);
          (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
            function () { copy.textContent = 'Copied!'; },
            function () { prompt('Copy this line:', t); });
        };
        var del = document.createElement('button');
        del.className = 'small-btn danger'; del.textContent = 'Forget';
        del.onclick = function () {
          if (!confirm('Forget ' + entry.name + '?')) return;
          var cur = learned(c); cur.splice(i, 1); save('learned.' + c.id, cur); renderTaught();
        };
        var btns = document.createElement('div');
        btns.className = 'row-btns';
        btns.appendChild(copy); btns.appendChild(del);
        row.appendChild(btns);
        sec.appendChild(row);
      });
      box.appendChild(sec);
    });
    if (!any) box.innerHTML = '<p class="muted">Nothing yet. When you stump me, tell me who it was and they\'ll show up here.</p>';
  }

  // ---------- bits ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function confetti() {
    var box = $('confetti');
    box.innerHTML = '';
    var colors = ['#ffd43b', '#ff6b6b', '#4dabf7', '#69db7c', '#da77f2', cat.color];
    for (var i = 0; i < 80; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 0.6 + 's';
      p.style.animationDuration = 1.8 + Math.random() * 1.4 + 's';
      p.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      box.appendChild(p);
    }
    setTimeout(function () { box.innerHTML = ''; }, 3800);
  }

  // ---------- wire up ----------
  $('btn-start').addEventListener('click', startGame);
  $('answers').addEventListener('click', function (e) {
    var b = e.target.closest('.ans'); if (b) answer(b.dataset.a);
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT') return;
    var map = { '1': 'yes', '2': 'probably', '3': 'unknown', '4': 'probnot', '5': 'no', y: 'yes', n: 'no' };
    if (map[e.key.toLowerCase()]) answer(map[e.key.toLowerCase()]);
  });
  $('btn-undo').addEventListener('click', undo);
  $('btn-quit').addEventListener('click', quit);
  $('btn-quit2').addEventListener('click', quit);
  $('btn-right').addEventListener('click', guessRight);
  $('btn-wrong').addEventListener('click', guessWrong);
  $('btn-again').addEventListener('click', function () { pickCategory(cat); });
  $('btn-again2').addEventListener('click', function () { pickCategory(cat); });
  $('teach-form').addEventListener('submit', teach);
  $('btn-taught').addEventListener('click', function () { renderTaught(); show('taught'); });

  renderHome();
})();

// Riff Rush: song library, the game itself, and making your own notes.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var COLORS = ['#18e0c8', '#ff3d9a', '#ffc233', '#9a6bff'];
  var LEVEL_INFO = [
    ['easy', 'Easy', '3 buttons, slow'],
    ['medium', 'Medium', '4 buttons'],
    ['hard', 'Hard', 'Faster, double notes'],
    ['expert', 'Expert', 'Everything']
  ];
  var WIN = 0.14;          // how close (seconds) a tap must be to count
  var LEAD = 2.2;          // quiet seconds before the song starts

  // ---------- settings ----------
  var settings = { speed: 1.7, offset: 0, vibe: false };
  try { Object.assign(settings, JSON.parse(localStorage.getItem('riffrush.settings') || '{}')); } catch (e) {}
  function saveSettings() { localStorage.setItem('riffrush.settings', JSON.stringify(settings)); }

  // ---------- storage (songs stay on this device) ----------
  var dbp = new Promise(function (res, rej) {
    var rq = indexedDB.open('riffrush', 1);
    rq.onupgradeneeded = function () { rq.result.createObjectStore('songs', { keyPath: 'id' }); };
    rq.onsuccess = function () { res(rq.result); };
    rq.onerror = function () { rej(rq.error); };
  });
  function store(mode, fn) {
    return dbp.then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction('songs', mode), out = fn(tx.objectStore('songs'));
        tx.oncomplete = function () { res(out && out.result); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  var putSong = function (s) { return store('readwrite', function (st) { return st.put(s); }); };
  var delSong = function (id) { return store('readwrite', function (st) { return st.delete(id); }); };
  var allSongs = function () { return store('readonly', function (st) { return st.getAll(); }); };

  // ---------- sound ----------
  var ctx = null;
  function audio() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }
  var cache = { id: null, buffer: null };   // the last song opened, ready to play

  // A short built-in song so the game can be tried before adding music.
  function demoBuffer() {
    var c = audio(), sr = c.sampleRate, bpm = 112, beat = 60 / bpm, bars = 16;
    var len = Math.floor(sr * (bars * 4 * beat + 2)), buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0);
    var roots = [110, 110, 146.83, 130.81], scale = [1, 1.2, 1.335, 1.5, 1.8, 2];
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function add(t, dur, fn) {
      var s = Math.floor(t * sr), n = Math.floor(dur * sr);
      for (var i = 0; i < n && s + i < len; i++) d[s + i] += fn(i / sr, i);
    }
    for (var bar = 0; bar < bars; bar++) {
      var root = roots[bar % 4], t0 = bar * 4 * beat + 0.5;
      for (var b = 0; b < 4; b++) {
        var t = t0 + b * beat;
        if (b % 2 === 0 || (bar % 4 === 3 && b === 3)) add(t, 0.25, function (x) {   // kick
          return Math.sin(2 * Math.PI * (50 * x + 60 * (1 - Math.exp(-x * 30)) / 30)) * Math.exp(-x * 14) * 0.9;
        });
        else add(t, 0.2, function (x) { return (Math.random() * 2 - 1) * Math.exp(-x * 22) * 0.5; });  // snare
        if (bar >= 2) add(t + beat / 2, 0.05, function (x) { return (Math.random() * 2 - 1) * Math.exp(-x * 90) * 0.18; });
        (function (f) {                                                                 // bass
          add(t, beat * 0.9, function (x) { return ((x * f) % 1 - 0.5) * Math.exp(-x * 4) * 0.35; });
        })(root / 2);
        if (bar >= 4) {                                                                 // lead
          var steps = bar % 2 ? 2 : 1;
          for (var k = 0; k < steps; k++) {
            if (rnd() < 0.25) continue;
            (function (f) {
              add(t + k * beat / 2, beat / steps * 0.85, function (x) {
                return (Math.sin(2 * Math.PI * f * x) > 0 ? 1 : -1) * Math.exp(-x * 5) * 0.14;
              });
            })(root * 2 * scale[Math.floor(rnd() * scale.length)]);
          }
        }
      }
    }
    return buf;
  }

  function loadBuffer(song) {
    if (cache.id === song.id && cache.buffer) return Promise.resolve(cache.buffer);
    var p = song.demo ? Promise.resolve(demoBuffer())
      : song.blob.arrayBuffer().then(function (ab) { return decode(ab); });
    return p.then(function (buf) { cache.id = song.id; cache.buffer = buf; return buf; });
  }
  function decode(ab) {
    return new Promise(function (res, rej) { audio().decodeAudioData(ab, res, rej); });
  }
  function channelsOf(buf) {
    var out = [];
    for (var i = 0; i < Math.min(2, buf.numberOfChannels); i++) out.push(buf.getChannelData(i));
    return out;
  }

  // ---------- screens ----------
  var songs = [], current = null;
  function show(id) {
    ['home', 'song', 'settings', 'game', 'results'].forEach(function (s) { $(s).classList.toggle('show', s === id); });
    window.scrollTo(0, 0);
  }
  function fmt(sec) { sec = Math.round(sec); return Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); }
  function starText(n) { return '★★★★★'.slice(0, n); }

  function renderHome() {
    var ul = $('songs');
    ul.innerHTML = '';
    songs.sort(function (a, b) { return (b.added || 0) - (a.added || 0); });
    songs.forEach(function (s) {
      var li = document.createElement('li');
      var best = 0;
      Object.keys(s.best || {}).forEach(function (k) { best = Math.max(best, s.best[k].stars); });
      li.innerHTML = '<div class="disc"></div><div><div class="nm"></div><div class="mt"></div></div><div class="go">&#9654;</div>';
      li.querySelector('.nm').textContent = s.name;
      li.querySelector('.mt').textContent = fmt(s.duration) + (best ? '  ' + starText(best) : '') + (s.custom ? '  · my notes' : '');
      li.onclick = function () { openSong(s); };
      ul.appendChild(li);
    });
    $('empty').hidden = songs.some(function (s) { return !s.demo; });
  }

  function openSong(s) {
    current = s;
    $('songName').textContent = s.name;
    $('songInfo').textContent = fmt(s.duration) + ' · about ' + s.bpm + ' beats a minute';
    var box = $('levels');
    box.innerHTML = '';
    LEVEL_INFO.forEach(function (lv) {
      var count = RiffChart.makeChart(s.onsets, lv[0], s.duration).length;
      var b = document.createElement('button');
      b.className = 'level'; b.dataset.lv = lv[0];
      var best = s.best && s.best[lv[0]];
      b.innerHTML = '<b></b><small></small><div class="st"></div>';
      b.querySelector('b').textContent = lv[1];
      b.querySelector('small').textContent = count + ' notes · ' + lv[2];
      b.querySelector('.st').textContent = best ? starText(best.stars) + ' ' + best.score : '';
      b.onclick = function () { startGame(s, 'play', lv[0]); };
      box.appendChild(b);
    });
    var mine = s.custom && s.custom.length;
    $('playMine').hidden = !mine;
    $('playMine').textContent = mine ? 'Play my notes (' + s.custom.length + ')' : '';
    $('recBtn').textContent = mine ? 'Make them again' : 'Make my own notes';
    $('renameBtn').hidden = $('delBtn').hidden = !!s.demo;
    show('song');
  }

  // ---------- adding songs ----------
  $('addBtn').onclick = function () { audio(); $('fileIn').click(); };
  $('fileIn').onchange = async function () {
    var files = Array.prototype.slice.call(this.files || []);
    this.value = '';
    if (!files.length) return;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    $('busy').hidden = false;
    var failed = [];
    for (var i = 0; i < files.length; i++) {
      var f = files[i], name = f.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ');
      $('busyText').textContent = 'Listening to "' + name + '"' + (files.length > 1 ? ' (' + (i + 1) + ' of ' + files.length + ')' : '');
      $('busyFill').style.width = '0%';
      try {
        var buf = await decode(await f.arrayBuffer());
        var a = await RiffChart.analyze(channelsOf(buf), buf.sampleRate, function (p) {
          $('busyFill').style.width = Math.round(p * 100) + '%';
        });
        var song = { id: 's' + Date.now() + '_' + i, name: name, blob: f, duration: a.duration, bpm: a.bpm,
          onsets: a.onsets, custom: null, best: {}, added: Date.now() };
        await putSong(song);
        songs.push(song);
        cache.id = song.id; cache.buffer = buf;
        renderHome();
      } catch (e) {
        console.error(e);
        failed.push(name);
      }
    }
    $('busy').hidden = true;
    if (failed.length) alert('This phone could not read: ' + failed.join(', ') + '. MP3, M4A and WAV files work best.');
  };

  $('renameBtn').onclick = function () {
    var n = prompt('Song name', current.name);
    if (n && n.trim()) { current.name = n.trim(); putSong(current); $('songName').textContent = current.name; renderHome(); }
  };
  $('delBtn').onclick = function () {
    if (!confirm('Remove "' + current.name + '" from Riff Rush? The music file on your phone is not deleted.')) return;
    delSong(current.id);
    songs = songs.filter(function (s) { return s !== current; });
    if (cache.id === current.id) cache = { id: null, buffer: null };
    renderHome(); show('home');
  };
  $('recBtn').onclick = function () { startGame(current, 'rec'); };
  $('playMine').onclick = function () { startGame(current, 'play', 'mine'); };
  $('againBtn').onclick = function () { startGame(G.song, 'play', G.level); };
  Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function (b) {
    b.onclick = function () {
      if (b.dataset.go === 'song' && current) openSong(current); else { renderHome(); show(b.dataset.go); }
    };
  });

  // settings screen
  $('setBtn').onclick = function () {
    $('speedSel').value = String(settings.speed);
    $('offIn').value = settings.offset; $('offVal').textContent = settings.offset;
    $('vibeIn').checked = settings.vibe;
    show('settings');
  };
  $('speedSel').onchange = function () { settings.speed = parseFloat(this.value); saveSettings(); };
  $('offIn').oninput = function () { settings.offset = parseInt(this.value, 10); $('offVal').textContent = settings.offset; saveSettings(); };
  $('vibeIn').onchange = function () { settings.vibe = this.checked; saveSettings(); };

  // ---------- the game ----------
  var cv = $('cv'), g2 = cv.getContext('2d');
  var G = null, raf = 0;
  var V = { w: 0, h: 0, cx: 0, hitY: 0, vy: 0, hw: 0, laneW: 0, dpr: 1 };

  function resize() {
    V.dpr = Math.min(window.devicePixelRatio || 1, 2);
    V.w = cv.clientWidth; V.h = cv.clientHeight;
    cv.width = Math.round(V.w * V.dpr); cv.height = Math.round(V.h * V.dpr);
    V.cx = V.w / 2;
    V.hitY = V.h * 0.8;
    V.vy = V.h * 0.02;
    V.hw = Math.min(V.w * 0.47, V.h * 0.42);
    V.laneW = G ? V.hw * 2 / G.lanes : V.hw / 2;
  }
  window.addEventListener('resize', function () { if (G) resize(); });

  async function startGame(song, mode, level) {
    var c = audio();
    if (c.state !== 'running') c.resume();      // must happen inside the tap
    stopSound();
    var buffer;
    try { buffer = await loadBuffer(song); }
    catch (e) { alert('This song could not be opened. Try adding it again.'); return; }
    var notes;
    if (mode === 'rec') notes = [];
    else if (level === 'mine') notes = song.custom.map(function (n) { return { t: n.t, l: n.l, d: n.d }; });
    else notes = RiffChart.makeChart(song.onsets, level, song.duration);
    var lanes = mode === 'play' && level !== 'mine' ? RiffChart.LEVELS[level].lanes : 4;

    G = { song: song, mode: mode, level: level, notes: notes, lanes: lanes, buffer: buffer, first: 0,
      score: 0, combo: 0, maxCombo: 0, perfect: 0, great: 0, good: 0, miss: 0,
      down: [0, 0, 0, 0], pressAt: [-9, -9, -9, -9], recStart: [null, null, null, null],
      flash: [0, 0, 0, 0], parts: [], judge: null, paused: false, ended: false, pulse: 0, shown: {} };
    show('game');
    resize();
    $('pause').hidden = true;
    $('recTag').hidden = mode !== 'rec';
    $('recCount').textContent = '0';
    hud();

    G.src = c.createBufferSource();
    G.src.buffer = buffer;
    G.src.connect(c.destination);
    G.startAt = c.currentTime + LEAD;
    G.src.start(G.startAt);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  function stopSound() {
    if (G && G.src) { try { G.src.stop(); } catch (e) {} G.src.disconnect(); G.src = null; }
    if (ctx && ctx.state === 'suspended' && G && G.paused) ctx.resume();
  }

  function now() {
    var lat = ctx.outputLatency || ctx.baseLatency || 0;
    return ctx.currentTime - G.startAt - lat - settings.offset / 1000;
  }

  function mult() { return Math.min(4, 1 + Math.floor(G.combo / 10)); }

  function hud() {
    var s = G.shown, m = mult();
    if (s.score !== G.score) { $('score').textContent = G.score; s.score = G.score; }
    if (s.m !== m) { $('mult').textContent = 'x' + m; $('mult').classList.toggle('hot', m === 4); s.m = m; }
    if (s.combo !== G.combo) { $('combo').textContent = G.combo >= 5 ? G.combo + ' streak' : ''; s.combo = G.combo; }
    $('mult').style.visibility = $('score').style.visibility = G.mode === 'rec' ? 'hidden' : 'visible';
  }

  function laneX(l) { return V.cx + (l - (G.lanes - 1) / 2) * V.laneW; }
  function proj(z) { return 1 / (1 + Math.max(z, -0.12) * 3.4); }
  function py(p) { return V.vy + (V.hitY - V.vy) * p; }

  function burst(l, color, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 260;
      G.parts.push({ x: laneX(l), y: V.hitY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 160, life: 0.5, c: color });
    }
  }

  function press(l) {
    if (!G || G.paused || G.ended || l < 0 || l >= G.lanes) return;
    var t = now();
    G.down[l]++;
    G.pressAt[l] = t;
    if (G.mode === 'rec') {
      if (t > 0 && G.recStart[l] === null) { G.recStart[l] = t; G.flash[l] = 1; burst(l, COLORS[l], 6); }
      return;
    }
    var hit = null, near = false;
    for (var i = G.first; i < G.notes.length; i++) {
      var n = G.notes[i];
      if (n.t > t + 0.3) break;
      if (n.l !== l || n.hit || n.miss) continue;
      near = true;
      if (Math.abs(n.t - t) <= WIN) { hit = n; break; }
    }
    if (!hit) {
      if (!near && G.combo) { G.combo = 0; hud(); }   // a stray tap ends the streak
      return;
    }
    var off = Math.abs(hit.t - t), pts, word, col;
    if (off <= 0.05) { pts = 100; word = 'PERFECT'; col = '#18e0c8'; G.perfect++; }
    else if (off <= 0.095) { pts = 75; word = 'GREAT'; col = '#ffc233'; G.great++; }
    else { pts = 50; word = 'GOOD'; col = '#c9b8ff'; G.good++; }
    hit.hit = true;
    hit.holding = hit.d > 0;
    G.combo++;
    G.maxCombo = Math.max(G.maxCombo, G.combo);
    G.score += pts * mult();
    G.flash[l] = 1; G.pulse = 1;
    G.judge = { text: word, col: col, at: t };
    burst(l, COLORS[l], off <= 0.05 ? 14 : 8);
    hud();
  }

  function release(l) {
    if (!G || l < 0 || l >= G.lanes) return;
    G.down[l] = Math.max(0, G.down[l] - 1);
    if (G.mode === 'rec' && G.down[l] === 0 && G.recStart[l] !== null) {
      var t0 = G.recStart[l], len = now() - t0;
      G.recStart[l] = null;
      G.notes.push({ t: Math.round(t0 * 1000) / 1000, l: l, d: len > 0.4 ? Math.round(len * 100) / 100 : 0, hit: true, made: true });
      $('recCount').textContent = G.notes.length;
    }
  }

  // touch and mouse
  var pointers = {};
  function laneAt(clientX) {
    var x = clientX - cv.getBoundingClientRect().left;
    return Math.max(0, Math.min(G.lanes - 1, Math.floor((x - (V.cx - V.hw)) / V.laneW)));
  }
  cv.addEventListener('pointerdown', function (e) {
    if (!G) return;
    e.preventDefault();
    var l = laneAt(e.clientX);
    pointers[e.pointerId] = l;
    press(l);
  });
  function pointerEnd(e) {
    if (!(e.pointerId in pointers)) return;
    release(pointers[e.pointerId]);
    delete pointers[e.pointerId];
  }
  cv.addEventListener('pointerup', pointerEnd);
  cv.addEventListener('pointercancel', pointerEnd);
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // keyboard: D F J K
  var KEYS = 'dfjk', keyDown = {};
  window.addEventListener('keydown', function (e) {
    if (!G || !$('game').classList.contains('show')) return;
    if (e.key === 'Escape' || e.key === ' ') { e.preventDefault(); G.paused ? resume() : pause(); return; }
    var l = KEYS.indexOf(e.key.toLowerCase());
    if (l < 0 || e.repeat || keyDown[l]) return;
    keyDown[l] = true; press(l);
  });
  window.addEventListener('keyup', function (e) {
    var l = KEYS.indexOf(e.key.toLowerCase());
    if (l < 0 || !keyDown[l]) return;
    keyDown[l] = false; release(l);
  });

  // pause
  function pause() {
    if (!G || G.paused || G.ended) return;
    G.paused = true;
    ctx.suspend();
    $('saveRecBtn').hidden = !(G.mode === 'rec' && G.notes.length);
    $('pause').hidden = false;
  }
  function resume() {
    if (!G || !G.paused) return;
    G.paused = false;
    for (var k in pointers) delete pointers[k];
    G.down = [0, 0, 0, 0];
    ctx.resume();
    $('pause').hidden = true;
  }
  $('pauseBtn').onclick = pause;
  $('resumeBtn').onclick = resume;
  $('restartBtn').onclick = function () { var g = G; stopSound(); startGame(g.song, g.mode, g.level); };
  $('quitBtn').onclick = function () { leave(); openSong(G.song); };
  $('saveRecBtn').onclick = function () { saveRecording(); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && G && $('game').classList.contains('show')) pause();
  });

  function leave() {
    G.ended = true;
    cancelAnimationFrame(raf);
    stopSound();
    if (ctx.state === 'suspended') ctx.resume();
  }

  function saveRecording() {
    var notes = G.notes.map(function (n) { return { t: n.t, l: n.l, d: n.d }; })
      .sort(function (a, b) { return a.t - b.t; });
    leave();
    if (notes.length) {
      G.song.custom = notes;
      if (G.song.best) delete G.song.best.mine;
      if (!G.song.demo) putSong(G.song);
      else localStorage.setItem('riffrush.demoNotes', JSON.stringify(notes));
    }
    renderHome();
    openSong(G.song);
  }

  function finish() {
    if (G.mode === 'rec') { saveRecording(); return; }
    leave();
    var total = G.notes.length || 1, hit = G.perfect + G.great + G.good;
    var acc = (G.perfect + G.great * 0.8 + G.good * 0.5) / total;
    var stars = acc >= 0.93 ? 5 : acc >= 0.82 ? 4 : acc >= 0.66 ? 3 : acc >= 0.45 ? 2 : 1;
    var s = G.song, old = s.best && s.best[G.level], isBest = !old || G.score > old.score;
    if (isBest) {
      s.best = s.best || {};
      s.best[G.level] = { score: G.score, stars: stars };
      if (!s.demo) putSong(s);
      else localStorage.setItem('riffrush.demoBest', JSON.stringify(s.best));
    }
    $('resTitle').textContent = s.name;
    $('resStars').innerHTML = starText(stars) + '<i>' + '★★★★★'.slice(stars) + '</i>';
    $('resScore').textContent = G.score;
    $('resBest').textContent = isBest && old ? 'New best score!' : old ? 'Best: ' + old.score : '';
    $('rHit').textContent = hit + ' of ' + G.notes.length + ' (' + Math.round(hit / total * 100) + '%)';
    $('rCombo').textContent = G.maxCombo;
    $('rPerfect').textContent = G.perfect;
    $('rGreat').textContent = G.great;
    $('rGood').textContent = G.good;
    $('rMiss').textContent = G.miss;
    show('results');
  }

  // ---------- drawing ----------
  var lastFrame = 0;
  function frame(ts) {
    if (!G || G.ended) return;
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (ts - lastFrame) / 1000 || 0.016);
    lastFrame = ts;
    if (G.paused) return;
    var t = now(), i, n, l;

    if (G.mode === 'play') {
      // notes that went by without a tap
      while (G.first < G.notes.length && G.notes[G.first].t < t - WIN) {
        n = G.notes[G.first++];
        if (!n.hit) {
          n.miss = true; G.miss++;
          if (G.combo) { G.combo = 0; hud(); }
          if (settings.vibe && navigator.vibrate) navigator.vibrate(25);
        }
      }
      // long notes being held
      for (i = Math.max(0, G.first - 12); i < G.notes.length; i++) {
        n = G.notes[i];
        if (n.t > t) break;
        if (!n.holding) continue;
        if (t >= n.t + n.d) { n.holding = false; n.doneHold = true; G.score += 50 * mult(); burst(n.l, COLORS[n.l], 10); hud(); }
        else if (!G.down[n.l]) { n.holding = false; n.dropped = true; }
        else { G.score += Math.round(dt * 150) * mult(); G.flash[n.l] = 1; hud(); }
      }
    }

    draw(t, dt);
    $('progFill').style.width = Math.max(0, Math.min(100, t / G.buffer.duration * 100)) + '%';
    if (t > G.buffer.duration + 0.8) finish();
  }

  function draw(t, dt) {
    var w = V.w, h = V.h, travel = settings.speed, i, l, p, x, y;
    g2.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    G.pulse = Math.max(0, G.pulse - dt * 3);

    // stage lights
    var bg = g2.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#150c33'); bg.addColorStop(0.55, '#0a0718'); bg.addColorStop(1, '#05040c');
    g2.fillStyle = bg; g2.fillRect(0, 0, w, h);
    var glow = g2.createRadialGradient(V.cx, py(proj(1)), 10, V.cx, py(proj(1)), h * 0.5);
    glow.addColorStop(0, 'rgba(122,77,255,' + (0.35 + G.pulse * 0.3) + ')');
    glow.addColorStop(1, 'rgba(122,77,255,0)');
    g2.fillStyle = glow; g2.fillRect(0, 0, w, h);

    // the track
    var pFar = proj(1), pNear = (h - V.vy) / (V.hitY - V.vy);
    function edge(side, pp) { return V.cx + side * V.hw * pp; }
    g2.beginPath();
    g2.moveTo(edge(-1, pFar), py(pFar)); g2.lineTo(edge(1, pFar), py(pFar));
    g2.lineTo(edge(1, pNear), h); g2.lineTo(edge(-1, pNear), h); g2.closePath();
    var tg = g2.createLinearGradient(0, py(pFar), 0, h);
    tg.addColorStop(0, '#0c0920'); tg.addColorStop(1, '#1b1438');
    g2.fillStyle = tg; g2.fill();

    // lit lanes while a button is down
    for (l = 0; l < G.lanes; l++) {
      G.flash[l] = Math.max(0, G.flash[l] - dt * 5);
      var lit = Math.max(G.flash[l], G.down[l] ? 0.35 : 0);
      if (lit <= 0) continue;
      var x0 = (l - G.lanes / 2) * V.laneW, x1 = x0 + V.laneW;
      g2.beginPath();
      g2.moveTo(V.cx + x0 * pFar, py(pFar)); g2.lineTo(V.cx + x1 * pFar, py(pFar));
      g2.lineTo(V.cx + x1 * pNear, h); g2.lineTo(V.cx + x0 * pNear, h); g2.closePath();
      g2.globalAlpha = lit * 0.28; g2.fillStyle = COLORS[l]; g2.fill(); g2.globalAlpha = 1;
    }

    // beat lines rolling toward you
    var beat = 60 / (G.song.bpm || 120);
    g2.strokeStyle = 'rgba(255,255,255,0.10)'; g2.lineWidth = 1;
    for (var k = Math.ceil(t / beat); k * beat < t + travel; k++) {
      p = proj((k * beat - t) / travel); y = py(p);
      g2.beginPath(); g2.moveTo(edge(-1, p), y); g2.lineTo(edge(1, p), y); g2.stroke();
    }
    // lane lines and edges
    for (i = 0; i <= G.lanes; i++) {
      var ox = (i - G.lanes / 2) * V.laneW, isEdge = i === 0 || i === G.lanes;
      g2.strokeStyle = isEdge ? '#7a4dff' : 'rgba(255,255,255,0.16)';
      g2.lineWidth = isEdge ? 3 : 1.5;
      g2.beginPath(); g2.moveTo(V.cx + ox * pFar, py(pFar)); g2.lineTo(V.cx + ox * pNear, h); g2.stroke();
    }

    // buttons
    var r = V.laneW * 0.4;
    for (l = 0; l < G.lanes; l++) {
      x = laneX(l);
      var on = G.down[l] > 0;
      g2.beginPath(); g2.ellipse(x, V.hitY, r, r * 0.5, 0, 0, Math.PI * 2);
      g2.fillStyle = on ? COLORS[l] : '#120d26'; g2.fill();
      g2.lineWidth = 4; g2.strokeStyle = COLORS[l]; g2.stroke();
      g2.beginPath(); g2.ellipse(x, V.hitY, r * 0.5, r * 0.25, 0, 0, Math.PI * 2);
      g2.fillStyle = on ? '#fff' : COLORS[l]; g2.globalAlpha = on ? 0.9 : 0.35; g2.fill(); g2.globalAlpha = 1;
    }

    // notes, far ones first
    var notes = G.notes, start = G.mode === 'play' ? Math.max(0, G.first - 12) : 0, end = start;
    while (end < notes.length && notes[end].t < t + travel) end++;
    for (i = end - 1; i >= start; i--) {
      var n = notes[i];
      if (G.mode === 'rec') continue;
      var z = (n.t - t) / travel;
      var col = n.miss || n.dropped ? '#4a4366' : COLORS[n.l];
      var off = (n.l - (G.lanes - 1) / 2) * V.laneW;
      if (n.d > 0 && !n.doneHold) {            // tail of a long note
        var zh = n.holding ? 0 : z, zt = Math.min(1, (n.t + n.d - t) / travel);
        if (zt > -0.1 && zt > zh) {
          var pa = proj(zh), pb = proj(zt), tw = V.laneW * 0.13;
          g2.beginPath();
          g2.moveTo(V.cx + (off - tw) * pa, py(pa)); g2.lineTo(V.cx + (off + tw) * pa, py(pa));
          g2.lineTo(V.cx + (off + tw) * pb, py(pb)); g2.lineTo(V.cx + (off - tw) * pb, py(pb)); g2.closePath();
          g2.fillStyle = col; g2.globalAlpha = n.holding ? 1 : 0.75; g2.fill(); g2.globalAlpha = 1;
        }
      }
      if (n.hit || z < -0.12) continue;
      p = proj(z); x = V.cx + off * p; y = py(p);
      var rr = r * p;
      g2.globalAlpha = Math.min(1, (1 - z) * 6);
      g2.beginPath(); g2.ellipse(x, y + rr * 0.12, rr, rr * 0.5, 0, 0, Math.PI * 2);
      g2.fillStyle = 'rgba(0,0,0,0.5)'; g2.fill();
      g2.beginPath(); g2.ellipse(x, y, rr, rr * 0.5, 0, 0, Math.PI * 2);
      g2.fillStyle = col; g2.fill();
      g2.lineWidth = Math.max(1, 3 * p); g2.strokeStyle = 'rgba(255,255,255,0.85)'; g2.stroke();
      g2.beginPath(); g2.ellipse(x, y - rr * 0.06, rr * 0.45, rr * 0.2, 0, 0, Math.PI * 2);
      g2.fillStyle = 'rgba(255,255,255,0.9)'; g2.fill();
      g2.globalAlpha = 1;
    }

    // sparks
    for (i = G.parts.length - 1; i >= 0; i--) {
      var q = G.parts[i];
      q.life -= dt; if (q.life <= 0) { G.parts.splice(i, 1); continue; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 700 * dt;
      g2.globalAlpha = q.life * 2; g2.fillStyle = q.c;
      g2.fillRect(q.x - 3, q.y - 3, 6, 6);
    }
    g2.globalAlpha = 1;

    // PERFECT / GREAT / GOOD
    g2.textAlign = 'center';
    if (G.judge && t - G.judge.at < 0.5) {
      var age = (t - G.judge.at) / 0.5;
      g2.globalAlpha = 1 - age;
      g2.font = 'italic 900 ' + Math.round(V.laneW * 0.36) + 'px "Trebuchet MS", sans-serif';
      g2.fillStyle = G.judge.col;
      g2.fillText(G.judge.text, V.cx, V.hitY - V.laneW * 0.8 - age * 24);
      g2.globalAlpha = 1;
    }
    g2.fillStyle = '#fff';
    if (t < 0) {
      g2.font = 'italic 900 ' + Math.round(h * 0.09) + 'px "Trebuchet MS", sans-serif';
      g2.fillText(t > -0.6 ? 'GO!' : 'Get ready', V.cx, h * 0.42);
    } else if (G.mode === 'rec' && !G.notes.length && t < 6) {
      g2.font = '700 ' + Math.round(Math.min(22, w * 0.05)) + 'px "Trebuchet MS", sans-serif';
      g2.fillText('Tap the buttons to the music', V.cx, h * 0.42);
    }
  }

  // for tests
  window.RiffRush = { state: function () { return G; }, now: now };

  // ---------- start ----------
  allSongs().then(function (list) {
    songs = list || [];
    var demo = { id: 'demo', demo: true, name: 'Demo Jam (try me)', duration: 36, bpm: 112, onsets: [], custom: null, best: {}, added: 0 };
    try {
      demo.best = JSON.parse(localStorage.getItem('riffrush.demoBest') || '{}');
      demo.custom = JSON.parse(localStorage.getItem('riffrush.demoNotes') || 'null');
    } catch (e) {}
    songs.push(demo);
    renderHome();
    // The demo is measured the first time it is opened.
    var open0 = openSong;
    openSong = function (s) {
      if (!s.demo || s.onsets.length) return open0(s);
      var buf = demoBuffer();
      cache.id = 'demo'; cache.buffer = buf;
      RiffChart.analyze(channelsOf(buf), buf.sampleRate).then(function (a) {
        s.onsets = a.onsets; s.duration = a.duration; open0(s);
      });
    };
  });
})();

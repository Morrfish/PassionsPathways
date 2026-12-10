// Mr. Morris's Game Studio: the game engine. It loads a game (things, levels, rules),
// moves things with their powers, runs the rules every frame and draws the screen.
// The player page gets this file pasted in, together with art.js and catalog.js.
(function () {
  'use strict';
  const A = window.GS_ART, C = window.GS_CAT;

  // ---------- sound effects, made on the fly (no sound files needed) ----------
  let actx = null;
  function audio() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + (delay || 0);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, delay) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + (delay || 0);
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), g = a.createGain();
    s.buffer = buf; g.gain.setValueAtTime(vol || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(g); g.connect(a.destination); s.start(t);
  }
  const SFX = {
    coin: () => { tone(988, 0.08, 'square', 0.12); tone(1319, 0.25, 'square', 0.12, null, 0.08); },
    jump: () => tone(280, 0.18, 'square', 0.1, 720),
    hit: () => { noise(0.18, 0.25); tone(220, 0.2, 'sawtooth', 0.12, 60); },
    powerup: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'square', 0.1, null, i * 0.08)),
    laser: () => tone(1400, 0.14, 'square', 0.08, 220),
    boom: () => { noise(0.5, 0.35); tone(120, 0.4, 'sine', 0.2, 40); },
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.18, 'triangle', 0.16, null, i * 0.1)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, null, i * 0.16)),
    click: () => tone(700, 0.05, 'square', 0.08),
    pop: () => tone(500, 0.08, 'sine', 0.2, 1100),
  };
  function sfx(name) { try { (SFX[name] || SFX.click)(); } catch (e) { /* sound is optional */ } }

  const KEYMAP = { ArrowLeft: 'Left', ArrowRight: 'Right', ArrowUp: 'Up', ArrowDown: 'Down', ' ': 'Space', Spacebar: 'Space', Enter: 'Enter', Shift: 'Shift' };
  function keyName(e) {
    if (KEYMAP[e.key]) return KEYMAP[e.key];
    if (e.key && e.key.length === 1) return e.key.toUpperCase();
    return e.key;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function compare(a, op, b) {
    switch (op) {
      case '=': case '==': case '===': return a === b;
      case '≠': case '!=': case '!==': return a !== b;
      case '>': return a > b;
      case '<': return a < b;
      case '≥': case '>=': return a >= b;
      case '≤': case '<=': return a <= b;
      default: throw new Error('"' + op + '" is not a way to compare. Use =, ≠, >, <, ≥ or ≤');
    }
  }
  function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  // opts: { startLevel, title (show a title card), onError(info), onEnd(info) }
  function start(project, canvas, opts) {
    opts = opts || {};
    const W = project.width || 800, H = project.height || 450;
    canvas.width = W; canvas.height = H;
    const g = canvas.getContext('2d');

    const byName = {}, byId = {};
    (project.things || []).forEach(t => {
      byName[t.name] = t; byId[t.id] = t;
      t._p = {};
      (t.powers || []).forEach(p => { t._p[p.type] = p; });
    });
    // Powers that point at other things store their id; the engine works with names.
    (project.things || []).forEach(t => {
      if (t._p.chase) t._p.chase._target = byId[t._p.chase.target] ? byId[t._p.chase.target].name : null;
      if (t._p.shooter) t._p.shooter._shot = byId[t._p.shooter.shot] || null;
    });

    let inst = [], uid = 0, levelIdx = 0, level = null, levelTime = 0, firstFrame = false;
    let counters = {}, msg = null, end = null, shakeT = 0, cam = { x: 0, y: 0 }, pending = null;
    let ruleState = {}, pick = {}, curRule = 0, program = null, problem = null, running = true, showTitle = !!opts.title;
    const held = {}, pressed = {};
    const mouse = { x: 0, y: 0, clicked: false, down: false, drag: null };

    function fail(e) {
      const info = { message: (e && e.message) || String(e), rule: (e && e.rule) || curRule || 0 };
      problem = info;
      if (opts.onError) opts.onError(info);
    }

    // ---------- the API rules and student code use ----------
    function thingNamed(name) {
      const t = byName[name];
      if (!t) throw new Error('There is no thing called "' + name + '". Check the spelling (capital letters count).');
      return t;
    }
    function sel(name) {
      if (pick[name]) return pick[name];
      thingNamed(name);
      return inst.filter(i => i.name === name && !i.dead);
    }
    function narrow(name, list) { pick[name] = list; return list.length > 0; }
    function val(name) { return counters[name] || 0; }
    function fill(text) { return String(text == null ? '' : text).replace(/\{([^}]+)\}/g, (m, k) => (k in counters ? counters[k] : m)); }
    function st() { return ruleState[curRule] || (ruleState[curRule] = {}); }

    const api = {
      rule(num, cond, act) {
        curRule = num; pick = {};
        try { if (cond()) act(); } catch (e) { if (!e.rule) e.rule = num; throw e; }
      },
      // checks
      start: () => firstFrame,
      always: () => true,
      every(sec) { const s = st(); sec = Math.max(0.05, Number(sec) || 1); if (s.next == null) s.next = sec; if (levelTime >= s.next) { s.next += sec; if (s.next <= levelTime) s.next = levelTime + sec; return true; } return false; },
      after(sec) { const s = st(); if (!s.done && levelTime >= (Number(sec) || 0)) { s.done = true; return true; } return false; },
      keyPressed: k => !!pressed[k],
      keyHeld: k => !!held[k],
      clicked(name) { if (!mouse.clicked) return narrow(name, []); return narrow(name, sel(name).filter(i => !i.hidden && mouse.x >= i.x && mouse.x <= i.x + i.w && mouse.y >= i.y && mouse.y <= i.y + i.h)); },
      clickedAnywhere: () => mouse.clicked,
      touches(a, b) {
        const la = sel(a), lb = sel(b), ra = new Set(), rb = new Set();
        for (const x of la) { if (x.hidden) continue; for (const y of lb) { if (x !== y && !y.hidden && overlap(x, y)) { ra.add(x); rb.add(y); } } }
        if (a === b) { pick[a] = Array.from(new Set([...ra, ...rb])); return ra.size > 0; }
        pick[a] = Array.from(ra); pick[b] = Array.from(rb);
        return ra.size > 0;
      },
      near(a, b, dist) {
        const lb = sel(b), d2 = dist * dist, rb = new Set();
        const ra = sel(a).filter(x => { let hit = false; lb.forEach(y => { if (x === y) return; const dx = (x.x + x.w / 2) - (y.x + y.w / 2), dy = (x.y + x.h / 2) - (y.y + y.h / 2); if (dx * dx + dy * dy <= d2) { hit = true; rb.add(y); } }); return hit; });
        if (a !== b) pick[b] = Array.from(rb);
        return narrow(a, ra);
      },
      onGround: a => narrow(a, sel(a).filter(i => i.ground)),
      falling: a => narrow(a, sel(a).filter(i => i.vy > 0 && !i.ground)),
      jumps: a => narrow(a, sel(a).filter(i => i.st.jumped)),
      shoots: a => narrow(a, sel(a).filter(i => i.st.shot)),
      leavesLevel: a => narrow(a, sel(a).filter(i => i.x + i.w < 0 || i.x > level.w || i.y > level.h || i.y + i.h < 0)),
      count: (a, op, num) => compare(sel(a).length, op, Number(num)),
      check: (c, op, num) => compare(val(c), op, Number(num)),
      chance: pct => Math.random() * 100 < pct,
      levelIs: name => level.name === name,
      // actions
      remove(a) { sel(a).forEach(i => { i.dead = true; }); },
      create(a, x, y) { const n = spawn(thingNamed(a), Number(x) || 0, Number(y) || 0); pick[a] = [n]; return n; },
      createOn(a, b) {
        const t = thingNamed(a), made = [];
        sel(b).forEach(o => { const n = spawn(t, 0, 0); n.x = o.x + o.w / 2 - n.w / 2; n.y = o.y + o.h / 2 - n.h / 2; n.sx = n.x; n.sy = n.y; if (o.flip) n.flip = true; made.push(n); });
        pick[a] = made; return made;
      },
      createRandom(a, edge) {
        const t = thingNamed(a), n = spawn(t, 0, 0), r = Math.random;
        // Spots along an edge are inside the part of the level you can see.
        const vx = cam.x, vy = cam.y;
        if (edge === 'top') { n.x = vx + r() * (W - n.w); n.y = vy - n.h; }
        else if (edge === 'bottom') { n.x = vx + r() * (W - n.w); n.y = vy + H; }
        else if (edge === 'left') { n.x = vx - n.w; n.y = vy + r() * (H - n.h); }
        else if (edge === 'right') { n.x = vx + W; n.y = vy + r() * (H - n.h); }
        else { n.x = r() * Math.max(0, level.w - n.w); n.y = r() * Math.max(0, level.h - n.h); }
        n.sx = n.x; n.sy = n.y;
        pick[a] = [n]; return n;
      },
      moveTo(a, x, y) { sel(a).forEach(i => { i.x = Number(x) || 0; i.y = Number(y) || 0; i.vx = 0; i.vy = 0; }); },
      sendBack(a) { sel(a).forEach(i => { i.x = i.sx; i.y = i.sy; i.vx = 0; i.vy = 0; }); },
      jump(a) { sel(a).forEach(i => { const p = i.t._p.platformer; i.vy = -((p && p.jump) || 520); i.ground = false; }); },
      setSpeed(a, vx, vy) { sel(a).forEach(i => { i.vx = Number(vx) || 0; i.vy = Number(vy) || 0; i.st.launched = true; }); },
      hide(a) { sel(a).forEach(i => { i.hidden = true; }); },
      show(a) { sel(a).forEach(i => { i.hidden = false; }); },
      setPicture(a, name) {
        const key = A.byName(String(name), project);
        if (!key) throw new Error('There is no picture called "' + name + '".');
        sel(a).forEach(i => { i.art = key; i.animT = 0; });
      },
      setText(a, text) { sel(a).forEach(i => { i.text = String(text); }); },
      add(c, num) { counters[c] = val(c) + (Number(num) || 0); },
      set(c, num) { counters[c] = Number(num) || 0; },
      sound: name => sfx(name),
      message(text, sec) { msg = { text: String(text), t: Number(sec) || 2 }; },
      shake(sec) { shakeT = Number(sec) || 0.4; },
      nextLevel() { if (levelIdx + 1 < project.levels.length) pending = levelIdx + 1; else api.win('You beat the game!'); },
      goToLevel(name) {
        const i = project.levels.findIndex(l => l.name === name);
        if (i < 0) throw new Error('There is no level called "' + name + '".');
        pending = i;
      },
      restartLevel() { pending = levelIdx; },
      win(text) { if (!end) { end = { win: true, text: String(text || 'You win!') }; sfx('win'); if (opts.onEnd) opts.onEnd(end); } },
      gameOver(text) { if (!end) { end = { win: false, text: String(text || 'Game over!') }; sfx('lose'); if (opts.onEnd) opts.onEnd(end); } },
      // helpers
      value: val,
      get: a => sel(a),
      random: (lo, hi) => { lo = Math.ceil(Number(lo) || 0); hi = Math.floor(Number(hi) || 0); return lo + Math.floor(Math.random() * (hi - lo + 1)); },
      mouseX: () => mouse.x,
      mouseY: () => mouse.y,
      time: () => levelTime,
    };

    try {
      const names = Object.keys(api);
      const body = '"use strict";\nreturn function () {\n' + C.compile(project) + '\n};';
      const make = new Function(...names, body);
      const vals = names.map(k => api[k]);
      program = make(...vals);
    } catch (e) {
      fail({ message: 'The code could not be read: ' + e.message, rule: 0 });
    }

    // ---------- things in the level ----------
    function spawn(t, x, y, w, h) {
      let size = { w: w || t.w || 48, h: h || t.h || 48 };
      const n = { uid: ++uid, t, name: t.name, x, y, w: size.w, h: size.h, vx: 0, vy: 0, flip: false, hidden: !!t.hidden, ground: false, angle: 0, sx: x, sy: y, face: { x: 1, y: 0 }, st: {}, dead: false, text: t.text || '', bob: Math.random() * 6 };
      if (t.kind === 'text') { const s = A.textSize(t, fill(n.text)); n.w = s.w; n.h = s.h; }
      const P = t._p;
      if (P.mover) {
        let d = P.mover.dir || 'right', sp = Number(P.mover.speed) || 0;
        if (d === 'random') d = ['right', 'left', 'up', 'down'][Math.floor(Math.random() * 4)];
        n.vx = d === 'right' ? sp : d === 'left' ? -sp : 0;
        n.vy = d === 'down' ? sp : d === 'up' ? -sp : 0;
        if (n.vx < 0) n.flip = true;
      }
      if (P.bounce) {
        const sp = Number(P.bounce.speed) || 200, ang = (Math.random() * 4 | 0) * 90 + 45;
        n.vx = Math.cos(ang * Math.PI / 180) * sp; n.vy = Math.sin(ang * Math.PI / 180) * sp;
      }
      inst.push(n);
      return n;
    }

    function loadLevel(i) {
      levelIdx = clamp(i | 0, 0, project.levels.length - 1);
      level = Object.assign({ w: W, h: H, bg: '#8fd3ff' }, project.levels[levelIdx]);
      level.w = Math.max(level.w || W, 1); level.h = Math.max(level.h || H, 1);
      inst = []; ruleState = {}; levelTime = 0; firstFrame = true; msg = null; pending = null;
      (level.items || []).forEach(it => { const t = byId[it.thing]; if (t) spawn(t, it.x, it.y, it.w, it.h); });
      updateCamera(true);
    }

    function restartGame() {
      counters = {};
      (project.counters || []).forEach(c => { counters[c.name] = Number(c.start) || 0; });
      end = null;
      loadLevel(opts.startLevel || 0);
    }

    // ---------- movement ----------
    let solids = [], plats = [];
    function pointBlocked(px, py) {
      for (const s of solids) if (px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h) return true;
      for (const p of plats) if (px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + 6) return true;
      return false;
    }
    function moveCollide(n, dx, dy) {
      const res = { hitX: false, hitY: false };
      n.ground = false;
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 8));
      const sx = dx / steps, sy = dy / steps;
      for (let k = 0; k < steps; k++) {
        if (sx) {
          n.x += sx;
          for (const s of solids) if (s !== n && overlap(n, s)) { n.x = sx > 0 ? s.x - n.w : s.x + s.w; res.hitX = true; }
        }
        if (sy) {
          const bottom = n.y + n.h;
          n.y += sy;
          for (const s of solids) if (s !== n && overlap(n, s)) { if (sy > 0) { n.y = s.y - n.h; n.ground = true; } else n.y = s.y + s.h; res.hitY = true; }
          if (sy > 0) for (const p of plats) {
            if (p !== n && bottom <= p.y + 0.5 && n.y + n.h >= p.y && n.x + n.w > p.x && n.x < p.x + p.w) { n.y = p.y - n.h; n.ground = true; res.hitY = true; }
          }
        }
      }
      if (res.hitX) n.vx = 0;
      if (res.hitY) n.vy = 0;
      return res;
    }
    const keyDown = (...ks) => ks.some(k => held[k]);
    const keyHit = (...ks) => ks.some(k => pressed[k]);

    function movePowers(n, dt) {
      const P = n.t._p;
      if (n.st.launched && !P.mover) {
        n.x += n.vx * dt; n.y += n.vy * dt;
        if (n.x < -300 || n.y < -300 || n.x > level.w + 300 || n.y > level.h + 300) n.dead = true;
      }
      if (P.platformer) {
        const s = P.platformer, sp = Number(s.speed) || 260, grav = Number(s.gravity) || 1500;
        const dir = (keyDown('Right', 'D') ? 1 : 0) - (keyDown('Left', 'A') ? 1 : 0);
        n.vx += (dir * sp - n.vx) * Math.min(1, dt * (n.ground ? 16 : 9));
        if (Math.abs(n.vx) < 1 && !dir) n.vx = 0;
        if (dir) n.flip = dir < 0;
        n.st.coyote = n.ground ? 0.1 : (n.st.coyote || 0) - dt;
        n.st.buf = keyHit('Up', 'W', 'Space') ? 0.12 : (n.st.buf || 0) - dt;
        if (n.st.buf > 0 && n.st.coyote > 0) { n.vy = -(Number(s.jump) || 560); n.st.buf = 0; n.st.coyote = 0; n.st.jumped = true; }
        if (!keyDown('Up', 'W', 'Space') && n.vy < 0) n.vy += grav * dt * 1.2;
        n.vy = Math.min(n.vy + grav * dt, 1100);
        moveCollide(n, n.vx * dt, n.vy * dt);
      } else if (P.topdown) {
        const sp = Number(P.topdown.speed) || 220;
        let dx = (keyDown('Right', 'D') ? 1 : 0) - (keyDown('Left', 'A') ? 1 : 0);
        let dy = (keyDown('Down', 'S') ? 1 : 0) - (keyDown('Up', 'W') ? 1 : 0);
        if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
        n.vx = dx * sp; n.vy = dy * sp;
        if (dx || dy) n.face = { x: dx, y: dy };
        if (dx) n.flip = dx < 0;
        moveCollide(n, n.vx * dt, n.vy * dt);
      }
      if (P.patrol) {
        const s = P.patrol;
        if (n.st.dir == null) n.st.dir = -1;
        n.vx = n.st.dir * (Number(s.speed) || 90);
        if (s.gravity !== false) n.vy = Math.min(n.vy + 1500 * dt, 1000); else n.vy = 0;
        const r = moveCollide(n, n.vx * dt, n.vy * dt);
        let turn = r.hitX;
        const dist = Number(s.distance) || 0;
        if (dist > 0 && Math.abs(n.x - n.sx) >= dist && Math.sign(n.x - n.sx) === n.st.dir) turn = true;
        if (s.gravity !== false && n.ground) {
          const px = n.st.dir > 0 ? n.x + n.w + 2 : n.x - 2;
          if (!pointBlocked(px, n.y + n.h + 4)) turn = true;
        }
        if ((n.st.dir < 0 && n.x <= 0) || (n.st.dir > 0 && n.x + n.w >= level.w)) turn = true;
        if (turn) n.st.dir *= -1;
        n.flip = n.st.dir < 0;
      }
      if (P.chase) {
        const s = P.chase, sp = Number(s.speed) || 80;
        let best = null, bd = Infinity;
        if (s._target) inst.forEach(o => {
          if (o.name !== s._target || o.dead || o === n) return;
          const dx = o.x + o.w / 2 - (n.x + n.w / 2), dy = o.y + o.h / 2 - (n.y + n.h / 2), d = dx * dx + dy * dy;
          if (d < bd) { bd = d; best = { dx, dy }; }
        });
        const range = Number(s.range) || 0;
        const go = best && (!range || bd <= range * range);
        if (s.gravity) {
          n.vx = go ? Math.sign(best.dx) * sp : 0;
          n.vy = Math.min(n.vy + 1500 * dt, 1000);
          moveCollide(n, n.vx * dt, n.vy * dt);
        } else {
          const len = go ? Math.sqrt(bd) || 1 : 1;
          n.vx = go ? best.dx / len * sp : 0; n.vy = go ? best.dy / len * sp : 0;
          moveCollide(n, n.vx * dt, n.vy * dt);
        }
        if (go && Math.abs(best.dx) > 2) n.flip = best.dx < 0;
      }
      if (P.mover) {
        n.x += n.vx * dt; n.y += n.vy * dt;
        if (P.mover.cleanup !== false && (n.x < -300 || n.y < -300 || n.x > level.w + 300 || n.y > level.h + 300)) n.dead = true;
      }
      if (P.bounce) {
        n.x += n.vx * dt;
        for (const s of solids) if (s !== n && overlap(n, s)) { n.x = n.vx > 0 ? s.x - n.w : s.x + s.w; n.vx = -n.vx; }
        if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx); } else if (n.x + n.w > level.w) { n.x = level.w - n.w; n.vx = -Math.abs(n.vx); }
        n.y += n.vy * dt;
        for (const s of solids) if (s !== n && overlap(n, s)) { n.y = n.vy > 0 ? s.y - n.h : s.y + s.h; n.vy = -n.vy; }
        if (n.y < 0) { n.y = 0; n.vy = Math.abs(n.vy); } else if (n.y + n.h > level.h) { n.y = level.h - n.h; n.vy = -Math.abs(n.vy); }
      }
      if (P.falls && !P.platformer && !P.patrol && !(P.chase && P.chase.gravity)) {
        n.vy = Math.min(n.vy + (Number(P.falls.gravity) || 1500) * dt, 1100);
        moveCollide(n, n.st.launched ? 0 : n.vx * dt, n.vy * dt);
      }
      if (P.shooter) {
        const s = P.shooter;
        n.st.cool = (n.st.cool || 0) - dt;
        if (s._shot && held[s.key || 'Space'] && n.st.cool <= 0) {
          n.st.cool = Math.max(0.05, Number(s.wait) || 0.3);
          const shot = spawn(s._shot, 0, 0), sp = Number(s.speed) || 550;
          shot.x = n.x + n.w / 2 - shot.w / 2; shot.y = n.y + n.h / 2 - shot.h / 2;
          let d = s.dir || 'facing', vx = 0, vy = 0;
          if (d === 'facing') {
            if (P.topdown && (n.face.x || n.face.y)) { const l = Math.hypot(n.face.x, n.face.y) || 1; vx = n.face.x / l * sp; vy = n.face.y / l * sp; }
            else vx = n.flip ? -sp : sp;
          } else if (d === 'up') vy = -sp; else if (d === 'down') vy = sp; else if (d === 'left') vx = -sp; else vx = sp;
          shot.vx = vx; shot.vy = vy; shot.flip = vx < 0; shot.st.launched = true; shot.sx = shot.x; shot.sy = shot.y;
          n.st.shot = true;
        }
      }
      if (P.spin) n.angle = (n.angle + (Number(P.spin.speed) || 180) * dt) % 360;
      if (P.wrap) {
        if (n.x + n.w < 0) n.x = level.w; else if (n.x > level.w) n.x = -n.w;
        if (n.y + n.h < 0) n.y = level.h; else if (n.y > level.h) n.y = -n.h;
      }
      if (P.stay) {
        if (n.x < 0) { n.x = 0; if (n.vx < 0) n.vx = 0; }
        if (n.x + n.w > level.w) { n.x = level.w - n.w; if (n.vx > 0) n.vx = 0; }
        if (n.y < 0) { n.y = 0; if (n.vy < 0) n.vy = 0; }
        if (P.stay.bottom !== false && n.y + n.h > level.h) { n.y = level.h - n.h; if (n.vy > 0) n.vy = 0; n.ground = true; }
      }
    }

    function updateCamera(snap) {
      const f = inst.find(i => i.t._p.camera && !i.dead);
      let tx = cam.x, ty = cam.y;
      if (f) { tx = f.x + f.w / 2 - W / 2; ty = f.y + f.h / 2 - H / 2; }
      else if (snap) { tx = 0; ty = 0; }
      tx = clamp(tx, 0, Math.max(0, level.w - W)); ty = clamp(ty, 0, Math.max(0, level.h - H));
      if (snap) cam = { x: tx, y: ty };
      else { cam.x += (tx - cam.x) * 0.18; cam.y += (ty - cam.y) * 0.18; }
    }

    // ---------- one step of the game ----------
    function step(dt) {
      levelTime += dt;
      solids = inst.filter(i => !i.dead && !i.hidden && i.t._p.solid);
      plats = inst.filter(i => !i.dead && !i.hidden && i.t._p.platform);
      // Dragging with the mouse.
      if (mouse.drag && !mouse.drag.dead) { mouse.drag.x = mouse.x - mouse.dragDx; mouse.drag.y = mouse.y - mouse.dragDy; mouse.drag.vx = 0; mouse.drag.vy = 0; }
      for (const n of inst.slice()) if (!n.dead && n !== mouse.drag) movePowers(n, dt);
      if (program) {
        try { program(); } catch (e) { fail(e); running = false; }
      }
      firstFrame = false;
      inst.forEach(i => {
        const key = i.art || i.t.art;
        if (A.frameCount(key, project) > 1) {
          const mode = i.t.anim || 'always';
          const moved = Math.abs(i.x - (i.px == null ? i.x : i.px)) + Math.abs(i.y - (i.py == null ? i.y : i.py)) > 0.3;
          if (mode === 'always' || (mode === 'moving' && moved)) i.animT = (i.animT || 0) + dt;
          else if (mode === 'moving') i.animT = 0;
        }
        i.px = i.x; i.py = i.y;
      });
      inst.forEach(i => { i.st.jumped = false; i.st.shot = false; if (i.t.kind === 'text') { const s = A.textSize(i.t, fill(i.text)); i.w = s.w; i.h = s.h; } });
      inst = inst.filter(i => !i.dead);
      if (pending != null) loadLevel(pending);
      else updateCamera(false);
      if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
      if (shakeT > 0) shakeT -= dt;
    }

    // ---------- drawing ----------
    function banner(text, y, size, color) {
      g.font = 'bold ' + size + 'px "Trebuchet MS", system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      const lines = String(text).split('\n');
      lines.forEach((line, i) => {
        const ly = y + (i - (lines.length - 1) / 2) * size * 1.2;
        g.lineWidth = Math.max(4, size / 5); g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(line, W / 2, ly);
        g.fillStyle = color || '#fff'; g.fillText(line, W / 2, ly);
      });
      g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    }
    function render() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = level.bg || '#8fd3ff';
      g.fillRect(0, 0, W, H);
      let ox = -Math.round(cam.x), oy = -Math.round(cam.y);
      if (shakeT > 0) { ox += Math.round((Math.random() - 0.5) * 12); oy += Math.round((Math.random() - 0.5) * 12); }
      const list = inst.filter(i => !i.hidden).sort((a, b) => ((a.t.layer == null ? 1 : a.t.layer) - (b.t.layer == null ? 1 : b.t.layer)) || (a.uid - b.uid));
      const t = performance.now() / 1000;
      for (const n of list) {
        const fixed = n.t.kind === 'text' && n.t.fixed;
        g.setTransform(1, 0, 0, 1, fixed ? 0 : ox, fixed ? 0 : oy);
        let y = n.y;
        if (n.t._p.float) y += Math.sin(t * (Number(n.t._p.float.speed) || 3) + n.bob) * (Number(n.t._p.float.height) || 6);
        const key = n.art || n.t.art;
        const frame = n.t.anim === 'never' ? 0 : Math.floor((n.animT || 0) * A.fps(key, project));
        A.draw(g, n.art ? Object.assign({}, n.t, { art: n.art }) : n.t, project, n.x, y, n.w, n.h, { flip: n.flip, angle: n.angle, text: fill(n.text), frame });
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      // Counters shown on screen.
      const shown = (project.counters || []).filter(c => c.show);
      if (shown.length) {
        g.font = 'bold 22px "Trebuchet MS", system-ui, sans-serif';
        g.textBaseline = 'top'; g.lineJoin = 'round';
        let x = 14;
        shown.forEach(c => {
          const s = c.name + ': ' + val(c.name);
          g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(s, x, 12);
          g.fillStyle = '#fff'; g.fillText(s, x, 12);
          x += g.measureText(s).width + 28;
        });
        g.textBaseline = 'alphabetic';
      }
      if (msg) banner(fill(msg.text), H * 0.28, 38, '#ffe066');
      if (end) {
        g.fillStyle = 'rgba(10,12,40,.72)'; g.fillRect(0, 0, W, H);
        banner(fill(end.text), H * 0.42, 52, end.win ? '#ffe066' : '#ff8a8a');
        banner('Press Space or click to play again', H * 0.62, 22, '#fff');
      }
      if (showTitle) {
        g.fillStyle = 'rgba(10,12,40,.6)'; g.fillRect(0, 0, W, H);
        banner(project.title || 'My Game', H * 0.4, 50, '#ffe066');
        banner('Click or press any key to start', H * 0.6, 22, '#fff');
      }
      if (problem) {
        g.fillStyle = 'rgba(120,10,30,.88)'; g.fillRect(0, H - 92, W, 92);
        g.font = 'bold 18px system-ui, sans-serif'; g.fillStyle = '#fff'; g.textBaseline = 'top';
        g.fillText(problem.rule ? 'Problem in rule ' + problem.rule + ':' : 'Problem:', 14, H - 82);
        g.font = '16px system-ui, sans-serif';
        const words = problem.message.split(' '); let line = '', y = H - 56;
        words.forEach(w => { if (g.measureText(line + w).width > W - 28) { g.fillText(line, 14, y); y += 20; line = ''; } line += w + ' '; });
        g.fillText(line, 14, y);
        g.textBaseline = 'alphabetic';
      }
    }

    // ---------- input ----------
    function toWorld(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * W + cam.x, y: (e.clientY - r.top) / r.height * H + cam.y };
    }
    const BLOCK = { Space: 1, Up: 1, Down: 1, Left: 1, Right: 1 };
    function onKeyDown(e) {
      const k = keyName(e);
      if (BLOCK[k]) e.preventDefault();
      audio();
      if (showTitle) { showTitle = false; return; }
      if (!held[k]) pressed[k] = true;
      held[k] = true;
      if (end && (k === 'Space' || k === 'Enter')) restartGame();
    }
    function onKeyUp(e) { held[keyName(e)] = false; }
    function onDown(e) {
      audio();
      if (showTitle) { showTitle = false; return; }
      if (end) { restartGame(); return; }
      const p = toWorld(e); mouse.x = p.x; mouse.y = p.y; mouse.clicked = true; mouse.down = true;
      const hit = inst.filter(i => !i.hidden && i.t._p.drag && p.x >= i.x && p.x <= i.x + i.w && p.y >= i.y && p.y <= i.y + i.h).pop();
      if (hit) { mouse.drag = hit; mouse.dragDx = p.x - hit.x; mouse.dragDy = p.y - hit.y; }
    }
    function onMove(e) { const p = toWorld(e); mouse.x = p.x; mouse.y = p.y; }
    function onUp() { mouse.down = false; mouse.drag = null; }
    function onBlur() { for (const k in held) held[k] = false; }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    // ---------- main loop ----------
    restartGame();
    let last = performance.now(), raf = 0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (running && !problem && !end && !showTitle) step(dt);
      for (const k in pressed) delete pressed[k];
      mouse.clicked = false;
      render();
    }
    raf = requestAnimationFrame(frame);

    return {
      stop() {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', onBlur);
        canvas.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      },
      // For tests: peek at the game.
      peek: () => ({ level: level.name, counters: Object.assign({}, counters), things: inst.map(i => ({ name: i.name, x: i.x, y: i.y, ground: i.ground })), end, problem }),
    };
  }

  window.GS_ENGINE = { start, sfx };
})();
